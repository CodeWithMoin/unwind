"""Compare JavaScript labs with separate Python implementations on deterministic fixtures.
Run from source directory with python3 qa/check.py
"""
from pathlib import Path
import json, subprocess, os
os.environ.setdefault("LOKY_MAX_CPU_COUNT","1")
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso, LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.metrics import adjusted_rand_score, f1_score, accuracy_score, r2_score
from collections import defaultdict
fixtures=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('export.cjs'))]))
stats=defaultdict(list)
def check(name,err,tolerance=1e-6):
    stats[name].append(float(err))
    assert err < tolerance,(name,err,'threshold',tolerance)
def pack(rows):
    return np.array([[r['x'],r['y']] for r in rows])
def follow(root, x):
    while 'feature' in root:
        root=root['left' if x['xy'.index(root['feature'])]<=root['cut'] else 'right']
    return root['value']
def rootoutputs(roots,X):
    return np.array([[follow(node,x) for node in roots] for x in X])
def sig(x):return 1./(1.+np.exp(-x))
for row in fixtures:
    lab=row['lab']
    X,T=pack(row['train']),pack(row['test'])
    cy,ct=[np.array([p['c'] for p in row[k]]) for k in ('train','test')]
    n=len(X)
    for name,case in row['results'].items():
        p,metrics,pred=case['params'],dict(case['metrics']),np.array(case['predictions'])
        assert np.isfinite(pred).all()
        if lab=='regression':
            A=X[:,0:1]**np.arange(1,p.get('degree',1)+1)
            B=T[:,0:1]**np.arange(1,p.get('degree',1)+1)
            m,s=A.mean(axis=0),A.std(axis=0)
            model=Ridge(alpha=n*p['lambda']) if name=='ridge' else Lasso(alpha=p['lambda'],tol=1e-11,max_iter=100000) if name=='lasso' else LinearRegression()
            truth=model.fit((A-m)/s,X[:,1]).predict((B-m)/s)
            check(name,np.max(np.abs(pred-truth)),1e-5)
            check('RMSE',abs(float(metrics['Test RMSE'])-np.mean((T[:,1]-pred)**2)**.5),.000501)
            check('R²',abs(float(metrics['Test R²'])-r2_score(T[:,1],pred)),.000501)
        elif lab in ('classification','trees'):
            if name=='logistic':
                lr=LogisticRegression(alpha=n*p['lambda'],tol=1e-11,max_iter=500)
                check(name,np.max(abs(lr.fit(X,cy).predict_proba(T)[:,1]-pred)),1e-6)
            elif name=='knn':
                neighbors=KNeighborsClassifier(n_neighbors=p['k']).fit(X,cy)
                check(name,np.max(abs(neighbors.predict_proba(T)[:,1]-pred)))
            elif name=='svm':
                svc=SVC(kernel='rbf',C=p['cost'],gamma=p['gamma'],tol=1e-8).fit(X,cy)
                check('svm margin',np.max(abs(svc.decision_function(T)-case['margin'])),5e-5)
                check(name,np.max(abs(sig(svc.decision_function(T))-pred)),2e-5)
            elif name=='bayes':
                likelihood=[]
                for c in range(2):
                    group=X[cy==c];var=np.maximum(group.var(axis=0),p['smoothing'])
                    likelihood.append(len(group)/n*(np.exp(-.5*(T-group.mean(axis=0))**2/var)/np.sqrt(2*np.pi*var)).prod(axis=1))
                check(name,np.max(abs(likelihood[1]/np.sum(likelihood,axis=0)-pred)))
            elif name=='cart':
                tree=DecisionTreeClassifier(max_depth=p['depth'],min_samples_leaf=p['leaf'],random_state=41).fit(X,cy)
                # Ties between equally good splits can select different features.
                check('cart training accuracy gap',abs(tree.score(X,cy)-accuracy_score(cy,rootoutputs(case['roots'],X)[:,0]>=.5)),.04)
                check(name,np.max(abs(rootoutputs(case['roots'],T)[:,0]-pred)))
            elif name=='forest':
                # Independent reconstruction of the bootstrap samples and class fractions.
                seed=654
                def index():
                    global seed
                    seed=(1664525*seed+1013904223)%(2**32)
                    return int((seed+.5)/2**32*n)
                def verify(node,indices):
                    if 'value' in node:
                        check('forest bootstrap leaves',abs(cy[indices].mean()-node['value']))
                        return
                    index()  # one RNG draw per internal split
                    selected=X[indices,'xy'.index(node['feature'])]<=node['cut']
                    verify(node['left'],indices[selected])
                    verify(node['right'],indices[~selected])
                for root in case['roots']:verify(root,np.array([index() for i in range(n)]))
                check(name,np.max(abs(rootoutputs(case['roots'],T).mean(1)-pred)))
                rf=RandomForestClassifier(max_depth=p['depth'],n_estimators=p['trees'],random_state=47).fit(X,cy)
                check('forest sklearn accuracy gap',abs(rf.score(T,ct)-accuracy_score(ct,pred>=.5)),.2)
            elif name=='boosting':
                logits=np.full(n,np.log(cy.mean()/(1-cy.mean())))
                test_logits=np.full(len(T),logits[0])
                for root in case['roots']:
                    pr=sig(logits)
                    def verify(node,indices):
                        if 'value' in node:
                            den=(pr[indices]*(1-pr[indices])).sum()+1e-6
                            step=np.clip((cy[indices]-pr[indices]).sum()/den,-5,5)
                            check('boost Newton updates',abs(node['value']-step))
                            return
                        sel=X[indices,'xy'.index(node['feature'])]<=node['cut']
                        verify(node['left'],indices[sel])
                        verify(node['right'],indices[~sel])
                    verify(root,np.arange(n))
                    logits+=p['rate']*rootoutputs([root],X)[:,0]
                    test_logits+=p['rate']*rootoutputs([root],T)[:,0]
                check(name,np.max(abs(sig(test_logits)-pred)))
                gb=GradientBoostingClassifier(max_depth=p['depth'],n_estimators=p['trees'],learning_rate=p['rate'],random_state=47).fit(X,cy)
                check('boost sklearn accuracy gap',abs(gb.score(T,ct)-accuracy_score(ct,pred>=.5)),.2)
            check('F1',abs(float(metrics['Test F1'])-f1_score(ct,pred>=.5)),.000501)
            check('Accuracy',abs(float(metrics['Test accuracy'][:-1])/100-accuracy_score(ct,pred>=.5)),.000501)
        elif lab=='clustering':
            if name=='kmeans':model=KMeans(n_clusters=p['k'],init=pack(case['initial']),n_init=1,max_iter=p['steps'],tol=0)
            elif name=='hierarchical':model=AgglomerativeClustering(n_clusters=p['k'],linkage='average')
            else:model=DBSCAN(eps=p['eps'],min_samples=p['minPts'])
            check(name,abs(1-adjusted_rand_score(case['labels'],model.fit_predict(X))))
        elif lab=='pca':
            m=PCA(n_components=1).fit(X)
            check(name,np.max(abs(pack(case['project'])-m.inverse_transform(m.transform(X)))))
            check('variance',abs(float(metrics['Variance kept'][:-1])/100-m.explained_variance_ratio_[0]),.000501)
        elif lab=='descent':
            coeff=np.array([-.8,-.5])
            A=np.column_stack((X[:,0],np.ones(n)))
            for step in case['trace']:
                check('descent parameters',np.max(abs(coeff-[step['w'],step['b']])))
                f=lambda w:np.mean((A@w-X[:,1])**2)
                check(name,abs(f(coeff)-step['loss']))
                h=1e-5;grad=np.array([(f(coeff+a)-f(coeff-a))/(2*h) for a in np.eye(2)*h])
                coeff-=p['rate']*grad
for k,a in stats.items():print(f'{k:32s}  {len(a):4} checks, max delta {max(a):.3g}')
print('PASS',sum(len(a) for a in stats.values()),'checks on',len(fixtures),'datasets.')
