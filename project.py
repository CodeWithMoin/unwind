import gzip,json,numpy as np
from sklearn.manifold import TSNE
anchors="""sun moon star stars planet earth world space solar orbit cosmos galaxy universe light sky astronaut nasa gravity satellite astronomy mars venus rocket telescope black hole science physics
ocean wave sea water shark dolphin fish beach whale coral sand ship boat swim oceanic river island lake mountain rainforest jungle rain snow climate desert sun winter summer spring wind nature cloud blue forest green tree flower rose garden rock fire ice air earth stone storm rainbow
dog cat kitten puppy tiger elephant panda lion bird fly wolf animal horse mouse eagle butterfly snake bear cow sheep turtle pet dinosaur
music piano violin guitar trumpet jazz rock song sound artist dance melody drum concert singer beat band orchestra pop rap classical album film movie cinema director drama actor star camera photography picture image design fashion color red orange yellow purple pink white black painting art painter architecture drawing poem poetry novel writer book read language words story newspaper literature creative
happy sad love heart angry joy sadness grief smiles smile hate feeling dream friend friendship child children parent young family mother father baby son daughter sister brother teacher school college student university studies education math mathematics history philosophy truth knowledge mind memory time life human man woman boy girl beautiful clever smart wise good bad fast slow big small high low tall short strong weak walk walking walked run running ran swim swimming swam play playing played go going went eat eating ate write writing wrote sing singing sang better best old new quiet bright dark
king queen prince princess crown palace royal castle throne kingdom leader government politics war peace power president election law religion god
paris france london england berlin germany italy rome madrid spain tokyo japan china beijing india delhi mumbai hyderabad bengaluru bangalore korea seoul canada ottawa russia moscow brazil australia sydney cairo egypt york america mexico country city travel airport river train station road street town village bridge house home hotel temple
coffee tea milk hot cold juice drink wine beer apple fruit banana orange mango strawberry rice bread cake kitchen food cheese cooking eat meat pizza chocolate potato vegetable restaurant salt water breakfast sweet sugar
tennis badminton shuttle racket sport sports football soccer ball cricket basketball chess baseball athlete game games player coach match team league goal race champion swimming olympics win stadium court golf cycling
money bank business finance price trade market economy job work company manager engineer doctor hospital medicine health brain body blood disease drug cancer therapy cell dna biology genes chemistry energy nuclear machine engine electric gas electricity car truck airplane plane train bicycle wheel driver speed transportation
computer computers intelligence artificial learning neural network robot robotics ai software code programming algorithm technology data digital internet web website information search google microsoft amazon phone iphone apple screen laptop hardware video media social news television radio space virtual model language transformer vector science computer machine mathematics statistics training security electronics silicon
morning evening night day year month monday sunday christmas light peace freedom courage calm hope adventure success fear surprise deep simple hard hot rich poor fire rain today tomorrow yesterday left right east west south north""".split()
words=[];rows=[]
with gzip.open('glove.gz','rt') as f:
 for j,line in enumerate(f):
  if j>=90000:break
  w,s=line.split(' ',1)
  if w.isascii() and w.isalpha() and w.islower() and 1<len(w)<=17:
   words.append(w);rows.append(np.fromstring(s,dtype=np.float32,sep=' '))
M=np.array(rows)
X=M/np.linalg.norm(M,axis=1,keepdims=True)
print('missing',set(anchors)-set(words))
seed=sorted({words.index(a) for a in anchors if a in words})
pick=set(range(1150))|set(seed)
nearest=np.argsort(-X[seed]@X.T,axis=1)[:,:64]
for row in nearest.T:
 for ix in row:
  if len(pick)<6000:pick.add(int(ix))
idx=sorted(pick)
words=[words[i] for i in idx];X=X[idx];M=M[idx]
json.dump(words,open('words.json','w'))
M.astype('<f4').tofile('vec.bin')
def show(s,t):
 top=np.argsort(-X@t)[:9];print(s,[(words[i],round(float(X[i]@t/np.linalg.norm(t)),3)) for i in top])
for a in 'ocean moon music king queen apple guitar space coffee tennis badminton computer love'.split():show(a,X[words.index(a)])
for a,b,c in [('king','man','woman'),('paris','france','italy'),('tokyo','japan','france'),('walked','walk','play')]:
 show(a+' - '+b+' + '+c,M[words.index(a)]-M[words.index(b)]+M[words.index(c)])
print(X.shape)
coords=TSNE(n_components=3,perplexity=23,random_state=17,init='pca',max_iter=900,angle=.62,verbose=2).fit_transform(X)
coords-=np.median(coords,axis=0)
coords/=np.percentile(np.linalg.norm(coords,axis=1),98)
json.dump(np.round(coords,5).astype(float).round(5).tolist(),open('xyz.json','w'))
print('complete')
