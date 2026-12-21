// Each proof keeps its technical argument in the static page. The extra steps
// connect that argument to measurements from the same lesson.
const {ads}=require('./mini-regression.cjs').data
module.exports={
 'logistic-regression':{
  data:require('./mini-classification.cjs').data.logit,
  steps:[
   ['Log loss grades a forecast. The less probability you gave the outcome that happened, the higher the penalty. Raise the score for the $1,800 card. Which loss goes down?',
    'Why the derivative is p − y','Score before the sigmoid',-4,4,.01,-3,-.75,'Fitted score'],
   ['Keep the $1,800 balance fixed and suppose the card defaults. Adjust the weight on balance. The gradient tells us which way to move that weight to reduce the loss. When it is negative, subtracting it increases the weight.',
    'From one card to the full gradient','Weight per $1,000',4,8,.01,4.5,5.5,'Fitted weight'],
   ['Imagine two cards. One repays at $800 and one defaults at $1,800. A positive weight classifies both correctly here. Turn it up. Accuracy stays perfect, yet log loss keeps falling.',
    'Why a convex loss may have no finite minimum','Weight on the scaled balance',0,10,.1,.1,6,'Try 6']
  ]
 },
 'linear-regression':{
  data:[ads.dots.length,ads.x,ads.y,ads.xx,ads.xy,ads.yy,ads.dots],
  steps:[
   ['Keep the tilt fixed. Slide the line up and down. Where does the blue error curve reach its lowest point? Here the misses above and below the line cancel. The line passes through the average market.',
    'Write squared error in matrix form', 'Vertical shift in units',-5000,5000,100,3500,0,'Center the line'],
   ['Tilt the line around the average market. Its intercept changes to keep the mean miss at zero. Now give bigger TV budgets more weight. If this weighted miss is positive, the line is too shallow. Find the slope where it reaches zero.',
    'The normal equations','Sales per extra $1,000',0,95,.01,15,47.54,'Best slope'],
   ['Give every market the same average TV budget. Keep sales unchanged. Tilt the black line. It still crosses the same red dot and makes the same prediction for every market. The dashed error curve stays flat. Without budget variation, we cannot learn the slope.',
    'When is the solution unique?', 'Sales per extra $1,000',0,95,.01,47.54,80,'Try a steep line']
  ]
 }
}
