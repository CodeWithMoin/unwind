// Original interactive lessons based on ISL 10. See qa/unsupervised-data.py.
// Keep each calculation self-contained for editing in the isolated Code tab.
module.exports={
 title:'PCA and clustering without labels',
 intro:'Compress a table into a picture. Follow eight cell samples through two clustering algorithms and see what the picture leaves out.',
 lessons:[
 {
  concept:'Principal components',topic:'Turn the line',
  title:'Can one number stand in for two?',
  summary:'Each dot represents a state. Its two coordinates are arrest rates for murder and assault. Drop the dot onto a line. Its position along the line is one number called a score.',
  prompt:'Turn the line from 0° to 45°. Watch California’s shadow and the strip of scores. Wider spread keeps more information about how the states differ. Now double the vertical scale. Does 45° still win?',
  controls:[['Line angle',0,180,3,0,'°'],['Vertical scale',1,2,1,1,'',['Equal spread','Double height']]],
  run:function run(degrees,scale){
    // Standardized murder and assault arrest rates. All 50 states, California first.
    const rows=/*rateDots*/[[0.2782682316,1.2628144219],[1.2425640839,0.7828393471],[-1.305932097,-1.0530653142],[1.7476714351,1.9707776574],[2.2068599361,0.4828549253],[-0.5712304953,-1.4970422585],[0.438984207,-0.7410815156],[-0.433473945,0.8068381008],[0.0257145561,0.3988592872],[-0.6630681955,-0.141112672],[-1.1911349718,-0.60908837],[0.1634711064,-0.1771108026],[1.5180771845,1.2988125526],[0.7604161578,0.9988281308],[-1.282972672,-1.3770484898],[1.2425640839,0.2068692573],[0.5078624822,1.1068225226],[0.0716334062,1.4788032056],[0.2323493815,0.230868011],[-1.0304189964,-0.7290821387],[0.5997001824,0.9388312464],[-0.1350014193,-0.6930840081],[-0.41051452,-0.6690852543],[1.7476714351,0.9388312464],[0.8063350079,1.5507994669],[-0.7778653208,-0.2611064407],[0.9900104083,1.0108275076],[-1.1681755467,-1.1850584598],[1.9083874104,1.0588250151],[0.2782682316,0.0868754885],[-0.41051452,-0.7410815156],[-0.8008247459,-0.8250771537],[1.0129698333,0.974829377],[-1.305932097,-1.3650491129],[-0.0890825692,-0.141112672],[0.8292944329,1.3708088138],[1.1966452338,1.9947764111],[-1.6044046227,-1.5090416353],[-0.1120419943,-0.60908837],[-0.2727579696,-0.237107687],[-0.3416362448,-0.7770796462],[-1.0074595713,0.0388779811],[-0.9156218711,-1.0170671836],[1.1277669586,0.3628611566],[-1.0533784214,-0.60908837],[-1.282972672,-1.4730435047],[-0.869703021,-0.3091039482],[-0.4793927951,-1.077064068],[-1.1911349718,-1.4130466204],[-0.2268391195,-0.1171139183]]
    // Correlation calculated on all 50 states.
    const r=/*r*/0.8018733117
    const t=degrees*Math.PI/180
    const u=Math.cos(t), v=Math.sin(t)
    const dots=rows.slice(0,16).map(([x,y])=>[x,y*scale])
    const allScores=rows.map(([x,y])=>x*u+y*scale*v)
    const scores=dots.map(([x,y])=>x*u+y*v)
    const shadow=scores.map(s=>[s*u,s*v])
    // Variance of uX + vY from both variances and their covariance.
    const variance=u*u+2*r*scale*u*v+scale*scale*v*v
    const total=1+scale*scale
    const angle=Math.atan2(2*r*scale,1-scale*scale)*90/Math.PI
    const best=(total+Math.hypot(1-scale*scale,2*r*scale))/2
    const kept=100*variance/total
    return {
      u,v,dots,scores,allScores,shadow,r,variance,angle,best,total,kept,
      bars:[['Your variance',variance],['Maximum',best]],
      result:'California scores '+scores[0].toFixed(2)+'. This line keeps '+kept.toFixed(1)+
        '% of total variation. The best direction is '+angle.toFixed(1)+'° and keeps '+
        (100*best/total).toFixed(1)+'%.'
    }
  },
  idea:'Each state has two 1973 arrest rates, for murder and assault. We subtract the average of each column and divide by its standard deviation. Zero now means average. One means one typical spread above average. The upper plot shows 16 states for clarity. The strip below shows all 50 scores. A large spread means the scores preserve more of the differences between states. There are no correct labels to predict here.',
  terms:[['Principal component analysis (PCA)','Find the direction that gives the most spread in the scores. That direction captures the most variation a single straight axis can keep.'],['Loading','A weight on a column. The two weights point along the line. They have squared lengths adding to one, so stretching the ruler cannot win.'],['Projection','Follow the shortest path from a dot to the line. Its landing point is the shadow. Its signed distance along the line from zero is the score.']],
  derive:['Draw a unit arrow along your line. At 0° it points right. At 90° it points up. Its horizontal and vertical parts are the two weights u and v.',
   'Multiply each coordinate by its weight and add. That is the dot product. Multiply this one score by the unit arrow to put its shadow back on the chart.',
   'Square the scores of all 50 states and divide their sum by 49 to get the sample variance. The scores already average zero. Divide by total variance to find the share kept.'],
  deeper:['Why the best direction is an eigenvector','Let S be the sample covariance matrix and w the unit arrow. Score variance is wᵀSw. Differentiating wᵀSw − λ(wᵀw − 1) gives Sw = λw. Multiply by wᵀ to see that λ is the variance. Take the largest eigenvalue. Equivalently, minimizing squared perpendicular gaps leaves the most variance on the line.'],
  pitfall:'Double the vertical scale. The best direction tilts upward even though no state changed. Units matter. These historical rates describe recorded arrests. They cannot tell us how many crimes actually occurred or why states differ.',
  edit:'Replace the angle with degrees + 180 in the expression for t. Check the score sign and the variance. The line should stay put.',
  quiz:['You reverse the arrow along the same line. What happens?', 'The kept variance doubles.','Scores reverse sign. The shadows stay put.','The two inputs become independent.',1,'Both weights change sign, so every score changes sign. Multiplying that score by the reversed arrow puts the shadow back at the same location.'],
  hints:['Squaring the scores removes the sign.','','The original measurements have not changed.'],
  interview:['Why scale before PCA?', 'A variable measured in large units can dominate the covariance matrix. Standardizing gives each nonconstant feature equal starting variance. If physical magnitude matters and units match, keeping the original scales can be more appropriate. Learn the scaling and PCA inside each training fold.'],
  related:'pca-svd'
 },
 {
  concept:'PCA reconstruction',topic:'Rebuild a state',
  title:'What did the line leave out?',
  summary:'A score tells us how far to move along one direction. Four measurements now need up to four directions. Each extra score restores some missing detail.',
  prompt:'Start with California. Add a second score and check the urban percentage. Then watch Assault as you add the third. Does every estimate get closer when the total gap shrinks?',
  controls:[['State',0,3,1,0,'',['CA','AL','ME','FL']],['Scores kept',0,4,1,1]],
  run:function run(row,k){
    // Four standardized columns. Directions learned on all 50 states.
    const axes=/*directions*/[[0.5358994749,0.5831836349,0.2781908746,0.5434320914],[-0.4181808654,-0.1879856042,0.8728061931,0.1673186354],[0.341232728,0.2681484278,0.3780157931,-0.8177779076],[0.6492278043,-0.7434074799,0.1338777308,0.0890243227]]
    const variance=/*eigen*/[2.4802415791,0.9897651525,0.3565631806,0.1734300877]
    // Projected scores for the four selectable states.
    const scores=/*scores*/[[2.4986128483,1.5274267208,-0.5925409998,-0.33855924],[0.9756604483,-1.1220012104,0.4398036613,0.154696581],[-2.3727401381,-0.37260865,0.0650222452,-0.3271385287],[2.9827596699,-0.0388342469,0.5710320634,-0.0953170415]]
    const names=['California','Alabama','Maine','Florida']
    function rebuild(count){
      return [0,1,2,3].map(j=>axes.slice(0,count).reduce(
        (s,axis,i)=>s+axis[j]*scores[row][i],0))
    }
    const original=rebuild(4), rebuilt=rebuild(k)
    const previous=rebuild(Math.max(0,k-1))
    // Undo standardization to recover rates per 100,000 or the urban percentage.
    const means=/*centers*/[7.788,170.76,65.54,21.232]
    const spreads=/*spreads*/[4.3555097642,83.33766084,14.4747634008,9.3663845311]
    const units=values=>values.map((x,j)=>means[j]+x*spreads[j])
    const observed=units(original),estimated=units(rebuilt),prior=units(previous)
    const squaredGaps=values=>original.reduce((s,v,j)=>s+(v-values[j])**2,0)
    const error=squaredGaps(rebuilt),previousError=squaredGaps(previous)
    const kept=variance.slice(0,k).reduce((s,n)=>s+n,0)*25
    return {
      axes,variance,scores:scores[row],name:names[row],original,rebuilt,observed,estimated,prior,error,previousError,kept,
      bars:[['Kept %',kept],['Lost %',100-kept]],
      result:'Across all 50 states, keeping '+k+' of 4 scores preserves '+kept.toFixed(1)+'% of variation. '+
        'For '+names[row]+', the sum of squared gaps is '+error.toFixed(3)+'.'
    }
  },
  idea:'The columns are three arrest rates per 100,000 people plus the percent living in urban areas. Each is centered and scaled. With zero scores the best constant guess for each column is its average. Every retained score adds a correction in a different direction. The total squared gap can only shrink or stay unchanged. Individual columns can get worse, since each correction moves several estimates together.',
  terms:[['PC1','The first principal component. Here the three arrest rates have large weights of the same sign.'],['PC2','The second direction is perpendicular to the first. It keeps as much of the leftover variation as possible. Urban population has a large weight here.'],['Variance explained','The fraction of the whole table’s variation kept by the selected components. A single state may be reconstructed much better or worse.']],
  derive:['Calculate the four directions once from all 50 standardized rows. Each row has four scores, one per direction. Start your reconstruction with four zeros.',
   'For one column, multiply each saved score by its weight for that column. Add the contributions. To undo standardization, multiply by that column’s original standard deviation and add its mean.',
   'For a row, square each gap and add. The same number comes from squaring and adding the omitted scores, because the directions are perpendicular unit vectors.'],
  deeper:['How many scores should I keep?', 'The variances of the four components add to 4. Each equals the squared singular value of the centered, scaled table divided by 49. Inspect the extra share gained with each component. For prediction, tune the count inside validation folds. A low-variance direction can be very informative about a target.'],
  pitfall:'Two scores here keep about 87% of the variation. For the cell samples in the next lesson, two keep only about 18%. A two-dimensional chart can hide most of what distinguishes the samples.',
  edit:'Change rebuild(k) to rebuild(0) for the rebuilt row. Check why every output coordinate is zero even though the original measurements have nonzero means.',
  quiz:['You store no scores. What does the reconstructed row represent?', 'Zero recorded arrests in every state.','The first row of the original table.','The average of each original column.',2,'Zero on a centered, standardized axis stands for that column’s mean. Restoring the units brings back the original averages.'],
  hints:['Read zero in standardized units.','No individual state is given priority.',''],
  interview:['Are different principal component scores independent?', 'Their sample covariance is zero, up to rounding. Independence is stronger. For example, a symmetric input and its square can have zero covariance even though one determines the other. With jointly Gaussian variables, zero covariance does imply independence.'],
  related:'pca-svd'
 },
 {
  concept:'K-means',topic:'Follow the diamonds',
  title:'Can a different start change the groups?',
  summary:'Each dot is a lab-grown cell sample from Chapter 1. K-means sends each dot to the closer diamond, then moves each diamond to the middle of its group.',
  prompt:'Start with 1 and 2. Watch dots switch groups as the diamonds move. Now start at 1 and 8. It settles sooner. Does it leave less error?',
  controls:[['Start at samples',0,2,1,0,'',['1 & 2','1 & 8','1 & 4']],['Rounds to run',1,4,1,4]],
  run:function run(start,limit){
    // First eight NCI60 cell lines, on the rounded Chapter 1 map.
    const points=/*map*/[[19.68,3.53],[22.91,6.39],[27.24,2.45],[42.48,-9.69],[54.98,-5.16],[26.96,6.73],[31.2,3.83],[22.16,10.31]]
    const seeds=[[0,1],[0,7],[0,3]]
    const d2=([x,y],[u,v])=>(x-u)**2+(y-v)**2
    function fit(pair){
      let centers=pair.map(i=>points[i])
      const rounds=[]
      for(let t=0;t<limit;t++){
        const groups=points.map(p=>d2(p,centers[0])<=d2(p,centers[1])?0:1)
        const next=centers.map((old,j)=>{
          const set=points.filter((p,i)=>groups[i]===j)
          if(!set.length)return old
          return [0,1].map(k=>set.reduce((s,p)=>s+p[k],0)/set.length)
        })
        const loss=c=>points.reduce((s,p,i)=>s+d2(p,c[groups[i]]),0)
        // Check if assigning again would move any point.
        const stable=points.every((p,i)=>
          groups[i]===(d2(p,next[0])<=d2(p,next[1])?0:1))
        rounds.push({centers,groups,next,before:loss(centers),after:loss(next),stable})
        if(stable)break
        centers=next
      }
      return rounds
    }
    // For eight dots we can check all splits. Keep dot 1 in group zero
    // so swapping the two group names never counts as a new split.
    let minimum=Infinity,bestGroups
    for(let mask=1;mask<=127;mask++){
      const groups=points.map((_,i)=>i===0?0:(mask>>(i-1))&1)
      let error=0
      for(const g of [0,1]){
        const set=points.filter((p,i)=>groups[i]===g)
        const mean=[0,1].map(j=>set.reduce((s,p)=>s+p[j],0)/set.length)
        error+=set.reduce((s,p)=>s+d2(p,mean),0)
      }
      if(error<minimum){minimum=error;bestGroups=groups}
    }
    const runs=seeds.map(fit)
    const rounds=runs[start], last=rounds.at(-1)
    const errors=runs.map(r=>r.at(-1).after)
    return {
      points,rounds,errors,minimum,bestGroups,
      bars:errors.map((v,i)=>['Start '+['1 & 2','1 & 8','1 & 4'][i],v]),
      result:(last.stable?'Stable after ':'Still changing after ')+rounds.length+
        (rounds.length===1?' round. ':' rounds. ')+'Squared distances add to '+last.after.toFixed(1)+
        '. The best of these starts within your limit gives '+Math.min(...errors).toFixed(1)+'.'
    }
  },
  idea:'The map compresses 6,830 measurements per sample into two PCA scores. Here we use only those two scores for the first eight of 64 cell lines. We ask for two groups. The recorded cell types never enter the calculation.',
  terms:[['Assignment','Measure the distance to each center and take the shorter one. A tie goes to the first center here.'],['Update','Average the horizontal positions within each group, then the vertical ones. The new center can be between samples.'],['Convergence','If another assignment changes nothing, the same averages will return. The process has settled. A round limit can also stop a run early.']],
  derive:['Start at two samples. For dot 3, subtract each center’s coordinates. Square both differences and add. The smaller sum wins.',
   'Move the first diamond to the average of its assigned coordinates. This is the point that minimizes the sum of squared distances for that group.',
   'Add the squared distances to the updated centers. Try another start with the same data and the same number of groups. Lower is better for this particular objective.'],
  deeper:['Why does every update help?', 'For a fixed group with mean m and any proposed center c, the squared distances to c sum to the squared distances to m plus n times the squared distance from m to c. The cross terms vanish because deviations from the mean sum to zero. Nearest-center assignment also cannot increase the objective. Neither step guarantees the globally best partition. With eight dots we can check every split. Fix dot 1 in blue, give the other seven two choices each and exclude the all-blue result. That leaves 2⁷ − 1 = 127 splits. The count grows exponentially.'],
  pitfall:'K-means favors compact groups. Uneven scales, outliers and elongated clusters can dominate its result. Try multiple starts, look for stability and check whether the distances make sense in the original measurements.',
  edit:'Change the second starting pair to [3,4]. The indices start at zero. Compare its error at one round and four rounds.',
  quiz:['The centers stop after one update. What can you conclude?', 'This is the best possible grouping.','Another assignment with those centers would keep these groups.','There are exactly two natural groups.',1,'We check whether a new assignment changes any membership. Another start can still give a smaller total squared distance.'],
  hints:['Compare 1 & 8 with 1 & 4.','','We chose two centers before fitting.'],
  interview:['Why not choose K by taking the smallest training error?', 'More centers can only improve or match the best achievable fit. One per dot gives zero error. Compare separation, stability under resampling and the usefulness of groups for the task. Check different initializations at each K.'],
  companion:['isl-finding-similar-stations','See the full 64-sample map in Chapter 1'],
  related:'k-means'
 },
 {
  concept:'Hierarchical clustering',topic:'Cut the tree',
  title:'When do two samples join?',
  summary:'Start with eight separate samples. Join the closest groups one pair at a time. The tree records each join. A horizontal cut turns the tree into groups.',
  prompt:'Set the cut to 88. Samples 1 and 2 are already together. Can 3 join them? Try Single, Average and Complete. Watch the ring marking the second join.',
  controls:[['Distance between groups',0,2,1,2,'',['Single','Average','Complete']],['Cut height',70,130,1,105]],
  run:function run(rule,cut){
    // Pairwise Euclidean distances between the eight standardized profiles.
    // Upper triangle, in order (1,2), (1,3), ..., (7,8).
    const distances=/*distances*/[77.0459356415,87.3056095865,103.1832232457,113.722950428,108.2936926088,110.3838637324,102.992369464,88.8953074103,106.6431785157,116.1609671654,111.7083740058,108.0612145013,106.1089836279,95.7998379276,101.0442935653,108.0419252745,113.6874096726,100.6514025886,107.0625260862,120.0284502882,125.5472966738,110.9495005625,114.3239406282,113.7342417651,107.8625598003,112.705899698,109.4207976614,116.2994528445]
    const d=Array.from({length:8},()=>Array(8).fill(0))
    let k=0
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)d[i][j]=d[j][i]=distances[k++]
    function tree(method){
      const active=d.map((_,i)=>[i])
      const joins=[]
      let groups=active.slice()
      while(active.length>1){
        let height=Infinity,a,b
        for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
          const pairs=active[i].flatMap(u=>active[j].map(v=>d[u][v]))
          const h=[Math.min(...pairs),pairs.reduce((s,x)=>s+x,0)/pairs.length,
                   Math.max(...pairs)][method]
          if(h<height){height=h;a=i;b=j}
        }
        const left=active[a],right=active[b]
        const cross=left.flatMap(i=>right.map(j=>({i,j,value:d[i][j]})))
        joins.push({left,right,height,cross})
        active[a]=left.concat(right)
        active.splice(b,1)
        if(height<=cut)groups=active.slice()
      }
      return {groups,joins}
    }
    const trees=[0,1,2].map(tree)
    const {groups,joins}=trees[rule]
    const counts=trees.map(t=>t.groups.length)
    const members=groups.map(g=>g.map(i=>i+1).join(', ')).join(' · ')
    return {
      joins,groups,counts,d,members,
      bars:counts.map((n,i)=>[['Single','Average','Complete'][i],n]),
      result:'At '+cut+', '+(8-groups.length)+' of 7 joins count. '+
        (groups.length===1?'All samples are together.':groups.length===8?'Every sample stands alone.':
          'The next join is at '+joins[8-groups.length].height.toFixed(2)+'.')
    }
  },
  idea:'Each leaf is one cell sample. Follow two branches until they meet. The height of that meeting tells you the distance between the two groups when they joined. The leaves can change horizontal order without changing the tree.',
  terms:[['Single linkage','Use the closest pair across two groups. A single bridge can join otherwise distant groups.'],['Average linkage','Average every cross-group pair distance. Each pair gets equal weight.'],['Complete linkage','Use the farthest pair. Every cross-group pair must fit below the cut for a join to count.']],
  derive:['Compute Euclidean distances using all standardized columns. Eight samples give 8 × 7 / 2 = 28 distinct pairs. The shortest pair forms the first group.',
   'Now compare group {1, 2} with sample 3. There are two cross-group distances. Take their minimum, mean or maximum according to your linkage rule.',
   'Repeat until there is one group. Each join at or below the cut reduces the count by one. The cut changes the partition without recalculating the tree.'],
  deeper:['Why linkage can change the tree','Single linkage makes the same groups as connecting all pairs within the cut and taking connected components. A distant pair can therefore belong to the same group. Complete linkage limits each group’s largest pair distance at a cut. Average linkage sits between these definitions. It weights pairs by the number of samples in each group.'],
  pitfall:'There are no targets here to tell us the right cut. Check several rules and repeat the analysis under small changes to the data. Similarity in a recorded profile alone cannot establish a biological category.',
  edit:'Replace height<=cut with height<cut. To expose the difference, set cut to distances[0], the first join height, before building the trees.',
  quiz:['Two leaves look close from left to right. How can you tell when they first joined?', 'Follow the branches up to their first common join.','Count the leaves between them.','Read the height of the topmost join.',0,'Horizontal order can change when branches rotate. Their first shared join has the height you need.'],
  hints:['','Rotating branches can change this count.','Some samples are already together much earlier.'],
  interview:['Must the two-group cut match K-means with K = 2?', 'No. Hierarchical merges cannot be undone and depend on the linkage. K-means can reassign points to reduce squared error. Here even the inputs differ. Compare methods on the same representation first.'],
  related:'hierarchical-clustering'
 },
 {
  concept:'Choosing a distance',topic:'Check the closest match',
  title:'Can the map hide a neighbor?',
  summary:'The nearest dot on a flat map can be far away in the original measurements. Test the same eight samples three ways.',
  prompt:'Start at sample 3. Follow sample 7 in the row below the map. Switch to All genes, then Pattern. Where does 7 move in the ranking?',
  controls:[['Sample',1,8,1,3],['Compare by',0,2,1,0,'',['Map','All genes','Pattern']]],
  run:function run(sample,mode){
    const points=/*map*/[[19.68,3.53],[22.91,6.39],[27.24,2.45],[42.48,-9.69],[54.98,-5.16],[26.96,6.73],[31.2,3.83],[22.16,10.31]]
    // Full-profile Euclidean distances and 1 minus Pearson correlation,
    // computed on all 6,830 standardized measurements of each pair.
    const distances=/*distances*/[77.0459356415,87.3056095865,103.1832232457,113.722950428,108.2936926088,110.3838637324,102.992369464,88.8953074103,106.6431785157,116.1609671654,111.7083740058,108.0612145013,106.1089836279,95.7998379276,101.0442935653,108.0419252745,113.6874096726,100.6514025886,107.0625260862,120.0284502882,125.5472966738,110.9495005625,114.3239406282,113.7342417651,107.8625598003,112.705899698,109.4207976614,116.2994528445]
    const dissimilarity=/*correlations*/[0.538918206,0.7603978917,0.7828083585,0.8956483878,0.8720185421,0.8630716255,0.8934926222,0.7459156248,0.8056658603,0.9013389689,0.8926419152,0.795419553,0.9063773102,0.6920826993,0.7164846888,0.8960232124,0.9469431443,0.8859001657,0.6552117699,0.8752448661,0.9219092492,0.8259062982,0.7539733076,0.7196006752,0.7318540557,0.7472097437,0.80681882,0.8737447942]
    const index=sample-1
    const pairs=[]
    let k=0
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
      if(i===index||j===index){
        const xy=Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])
        pairs.push({id:(i===index?j:i)+1,dist:[xy,distances[k],dissimilarity[k]]})
      }
      k++
    }
    const ranked=[0,1,2].map(m=>pairs.slice().sort((a,b)=>a.dist[m]-b.dist[m]))
    const winners=ranked.map(list=>list[0].id)
    const order=ranked[mode]
    const winner=order[0].id
    const lead=['On the map','Using all genes','By pattern'][mode]
    return {
      points,order,winners,ranked,
      bars:order.slice(0,3).map(p=>['Sample '+p.id,p.dist[mode]]),
      result:lead+', sample '+winner+' is closest to '+sample+'. '+
        (winners[0]===winners[1]?'The map and full Euclidean distance agree here.':
         'The map picks '+winners[0]+' while full Euclidean distance picks '+winners[1]+'.')
    }
  },
  idea:'The map keeps only two directions, about 18% of variation across the 64 original cell lines. A gap in one of the other directions disappears on screen. The map always shows the same positions. Only the rule for picking a neighbor changes. Sample 7 is first for sample 3 on the map and last by full distance. Compare ranks across rules. Their distance numbers use different scales.',
  terms:[['Map','Use straight-line distance on the first two PCA scores, rounded to match Chapter 1.'],['All genes','Use straight-line distance on all 6,830 measurements. Each gene was standardized across the 64 cell lines first.'],['Pattern','Compare the shape of the two standardized profiles across genes. Pearson correlation is high when their relative highs and lows line up. Use 1 minus correlation so smaller means closer.']],
  derive:['On the two-dimensional map, square the horizontal and vertical gaps, add them and take the square root. Search only the other seven samples.',
   'Repeat in 6,830 dimensions using the same recipe. Here we look up the full distances computed from the original standardized table. Projection drops terms and can change the ranking.',
   'For pattern, subtract each profile’s own mean and divide it by its length after centering. The dot product is correlation r. Sort by 1 − r. A perfect positive match gets zero.'],
  deeper:['How much distance did projection remove?', 'With orthonormal PCA directions, squared full distance equals squared map distance plus squared distance in all omitted directions, up to rounding in this display. A large total variance share still cannot guarantee correct local rankings. Measure neighbor overlap across many samples before trusting a map.'],
  pitfall:'A constant profile has no defined correlation. A positive rescaling or uniform shift of one whole profile preserves its pattern but can change its Euclidean neighbors. Decide whether magnitude matters before clustering.',
  edit:'Replace dissimilarity[k] with 1 - dissimilarity[k]. Sorting now puts the lowest correlation first. Reverse the sort for that mode to recover the original winner.',
  quiz:['The nearest sample on the map changes when you include all genes. What happened?', 'PCA must have used the known cell labels.','Two scores always keep the nearest neighbor.','The omitted directions contain differences between the samples.',2,'The two largest directions capture global variation. A pair can be separated mainly along other directions.'],
  hints:['PCA used only the measurements.','Compare the winners for sample 3.',''],
  interview:['Can you feed 1 − correlation to ordinary K-means?', 'Ordinary K-means minimizes squared Euclidean distances to arithmetic means. For centered, unit-length profiles, squared Euclidean distance between two rows is 2(1 − r). You can cluster these transformed rows, or explicitly choose a method with normalized centers if you want angular comparisons.'],
  related:'hierarchical-clustering'
 }
 ]
}
