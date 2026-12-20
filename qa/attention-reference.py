import json,numpy as np,math
file=open('model.safetensors','rb')
meta=json.loads(file.read(int.from_bytes(file.read(8),'little')))
raw=file.read()
weights={}
for k,v in meta.items():
 if 'shape' not in v:continue
 i,j=v['data_offsets']
 weights[k[5:]]=np.frombuffer(raw[i:j],np.float32).reshape(v['shape']).astype(float)
vocab=open('vocab.txt').read().splitlines()
def norm(x,n):
 return (x-x.mean(-1,keepdims=True))/np.sqrt(x.var(-1,keepdims=True)+1e-12)*weights[n+'.weight']+weights[n+'.bias']
def fc(x,n):
 return x@weights[n+'.weight'].T+weights[n+'.bias']
def check(s,masked,temperature,adjust):
 ids=[vocab.index(a) for a in ['[CLS]']+s.split()+['[SEP]']]
 N=len(ids)
 x=norm(weights['embeddings.word_embeddings.weight'][ids]+weights['embeddings.position_embeddings.weight'][:N]+weights['embeddings.token_type_embeddings.weight'][0],'embeddings.LayerNorm')
 result=[]
 for layer in range(2):
  p='encoder.layer.'+str(layer)+'.'
  q,k,v=[fc(x,p+'attention.self.'+b).reshape(N,2,64).transpose(1,0,2) for b in ['query','key','value']]
  scores=q@k.transpose(0,2,1)/8
  e=np.exp(scores/(temperature if layer==adjust else 1))
  if masked:e=np.tril(e)
  probs=e/e.sum(-1,keepdims=True)
  out=probs@v
  result.append({'scores':scores.tolist(),'att':probs.tolist(),'outputs':out.tolist()})
  a=norm(x+fc(out.transpose(1,0,2).reshape(N,128),p+'attention.output.dense'),p+'attention.output.LayerNorm')
  mid=fc(a,p+'intermediate.dense')
  x=norm(a+fc(mid*.5*(1+np.vectorize(math.erf)(mid/np.sqrt(2))),p+'output.dense'),p+'output.LayerNorm')
 return result
cases=[['the stars shine in the night sky',False,1.,1],['she sat by the river bank',True,1.,1],['the river flows into the sea',False,.25,0],['a bird spread its wings',True,3.,1]]
json.dump([[args,check(*args)] for args in cases],open('expected.json','w'))
