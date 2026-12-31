// Generic exercise names and built-in starter routines. External demonstrations and metadata
// are attributed separately to the Open Exercises Dataset, CC BY 4.0.
const GROUPS={
 Chest:['Bench press|Barbell','Incline bench press|Barbell','Decline bench press|Barbell','Dumbbell bench press|Dumbbell','Incline dumbbell press|Dumbbell','Dumbbell fly|Dumbbell','Cable crossover|Cable','Cable chest fly|Cable','Pec deck|Machine','Chest press|Machine','Push-up|Bodyweight','Incline push-up|Bodyweight','Chest dip|Bodyweight','Close-grip bench press|Barbell'],
 Back:['Lat pulldown|Cable','Wide-grip lat pulldown|Cable','Close-grip lat pulldown|Cable','Seated cable row|Cable','Wide-grip cable row|Cable','Barbell row|Barbell','Pendlay row|Barbell','Dumbbell row|Dumbbell','Chest-supported row|Dumbbell','T-bar row|Machine','Pull-up|Bodyweight','Chin-up|Bodyweight','Assisted pull-up|Machine','Straight-arm pulldown|Cable','Deadlift|Barbell','Back extension|Bodyweight'],
 Shoulders:['Shoulder press|Dumbbell','Seated dumbbell press|Dumbbell','Barbell overhead press|Barbell','Machine shoulder press|Machine','Arnold press|Dumbbell','Lateral raise|Dumbbell','Cable lateral raise|Cable','Front raise|Dumbbell','Reverse fly|Dumbbell','Reverse pec deck|Machine','Face pull|Cable','Upright row|Barbell','Dumbbell shrug|Dumbbell','Barbell shrug|Barbell'],
 Biceps:['Dumbbell curl|Dumbbell','Hammer curl|Dumbbell','Barbell curl|Barbell','EZ-bar curl|Barbell','Incline dumbbell curl|Dumbbell','Preacher curl|Machine','Cable curl|Cable','Concentration curl|Dumbbell','Reverse curl|Barbell','Spider curl|Dumbbell'],
 Triceps:['Triceps pushdown|Cable','Rope pushdown|Cable','Overhead cable extension|Cable','Overhead rope triceps extension|Cable','Overhead dumbbell extension|Dumbbell','Skull crusher|Barbell','Triceps kickback|Dumbbell','Bench dip|Bodyweight','Triceps dip|Bodyweight','Diamond push-up|Bodyweight'],
 Quadriceps:['Squat|Barbell','Front squat|Barbell','Goblet squat|Dumbbell','Leg press|Machine','Hack squat|Machine','Leg extension|Machine','Bulgarian split squat|Dumbbell','Forward lunge|Dumbbell','Reverse lunge|Dumbbell','Step-up|Dumbbell','Bodyweight squat|Bodyweight','Wall sit|Bodyweight'],
 Hamstrings:['Romanian deadlift|Barbell','Dumbbell Romanian deadlift|Dumbbell','Leg curl|Machine','Lying leg curl|Machine','Seated leg curl|Machine','Nordic hamstring curl|Bodyweight','Stiff-leg deadlift|Barbell','Good morning|Barbell'],
 Glutes:['Hip thrust|Barbell','Glute bridge|Bodyweight','Cable kickback|Cable','Hip abduction|Machine','Hip adduction|Machine','Sumo deadlift|Barbell','Cable pull-through|Cable','Single-leg glute bridge|Bodyweight','Kettlebell swing|Kettlebell'],
 Calves:['Calf raise|Machine','Standing calf raise|Machine','Seated calf raise|Machine','Leg press calf raise|Machine','Single-leg calf raise|Bodyweight'],
 Core:['Plank|Bodyweight','Side plank|Bodyweight','Crunch|Bodyweight','Reverse crunch|Bodyweight','Hanging knee raise|Bodyweight','Hanging leg raise|Bodyweight','Cable crunch|Cable','Ab wheel rollout|Other','Dead bug|Bodyweight','Bird dog|Bodyweight','Pallof press|Cable','Russian twist|Bodyweight','Mountain climber|Bodyweight'],
 Forearms:['Wrist curl|Dumbbell','Reverse wrist curl|Dumbbell','Farmer carry|Dumbbell','Wrist roller|Other'],
 Cardio:['Treadmill walk|Machine','Treadmill run|Machine','Stationary bike|Machine','Elliptical|Machine','Rowing machine|Machine','Skipping rope|Other','Outdoor walk|Bodyweight','Outdoor run|Bodyweight','Stair climber|Machine'],
 Mobility:['Hip flexor stretch|Bodyweight','Hamstring stretch|Bodyweight','Calf stretch|Bodyweight','Chest stretch|Bodyweight','Thoracic rotation|Bodyweight','Cat-cow|Bodyweight','Child pose|Bodyweight']
};
const timedNames=new Set(['Plank','Side plank','Wall sit','Farmer carry',...GROUPS.Cardio.map(x=>x.split('|')[0]),...GROUPS.Mobility.map(x=>x.split('|')[0])]);
const BASE_EXERCISES=Object.entries(GROUPS).flatMap(([group,items])=>items.map(item=>{let [name,equipment]=item.split('|');return {name,group,equipment,mode:timedNames.has(name)?'time':'reps'}}));
const PRESET_DATA=[
 ['Strength splits','Push','Chest, shoulders and triceps','Bench press;Incline dumbbell press;Shoulder press;Lateral raise;Triceps pushdown'],
 ['Strength splits','Pull','Back and biceps','Lat pulldown;Seated cable row;Dumbbell row;Face pull;Dumbbell curl;Hammer curl'],
 ['Strength splits','Leg day','Quads, hamstrings, calves','Squat;Leg press;Romanian deadlift;Leg curl;Calf raise'],
 ['Strength splits','Shoulders & arms','Delts, biceps, triceps','Shoulder press;Lateral raise;Reverse fly;Dumbbell curl;Hammer curl;Triceps pushdown'],
 ['Strength splits','Upper A','Horizontal push and pull','Bench press;Barbell row;Dumbbell bench press;Lat pulldown;Dumbbell curl;Triceps pushdown'],
 ['Strength splits','Upper B','Vertical push and pull','Barbell overhead press;Pull-up;Incline dumbbell press;Seated cable row;Face pull;Hammer curl'],
 ['Strength splits','Lower A','Quad emphasis','Squat;Leg press;Bulgarian split squat;Leg extension;Seated calf raise'],
 ['Strength splits','Lower B','Posterior chain','Romanian deadlift;Hip thrust;Seated leg curl;Reverse lunge;Standing calf raise'],
 ['Muscle focus','Chest','Presses and fly variations','Bench press;Incline dumbbell press;Chest press;Cable crossover;Push-up'],
 ['Muscle focus','Back','Rows and vertical pulling','Lat pulldown;Barbell row;Seated cable row;Straight-arm pulldown;Back extension'],
 ['Muscle focus','Shoulders','Front, side and rear delts','Shoulder press;Cable lateral raise;Reverse pec deck;Face pull'],
 ['Muscle focus','Biceps','Curl variations','Barbell curl;Incline dumbbell curl;Hammer curl;Cable curl'],
 ['Muscle focus','Triceps','Extension variations','Close-grip bench press;Rope pushdown;Overhead cable extension;Skull crusher'],
 ['Muscle focus','Quads','Knee-dominant strength','Front squat;Leg press;Leg extension;Step-up'],
 ['Muscle focus','Glutes & hamstrings','Hip-dominant strength','Romanian deadlift;Hip thrust;Leg curl;Hip abduction'],
 ['Muscle focus','Core','Trunk stability','Plank;Side plank;Dead bug;Cable crunch;Bird dog'],
 ['Full body & camp','Full body A','Barbell and machines','Squat;Bench press;Lat pulldown;Romanian deadlift;Plank'],
 ['Full body & camp','Full body B','Dumbbells and machines','Goblet squat;Dumbbell bench press;Dumbbell row;Dumbbell Romanian deadlift;Shoulder press'],
 ['Full body & camp','Camp dumbbells','Limited equipment','Goblet squat;Dumbbell bench press;Dumbbell row;Reverse lunge;Lateral raise;Hammer curl'],
 ['Full body & camp','Bodyweight','No machine required','Bodyweight squat;Push-up;Reverse lunge;Glute bridge;Plank;Bird dog'],
 ['Cardio & mobility','Cardio circuit','Timed cardio log','Treadmill walk;Stationary bike;Rowing machine'],
 ['Cardio & mobility','Core & mobility','Timed and rep-based movements','Plank;Side plank;Cat-cow;Hip flexor stretch;Thoracic rotation'],
 ['Cardio & mobility','Recovery mobility','Gentle mobility','Hip flexor stretch;Hamstring stretch;Calf stretch;Chest stretch;Child pose']
];
// Reusable, non-personal five-day baseline template. Actual loads and logs stay on device.
const FIVE_DAY_CATEGORY='5-day training plan';
const targetMove=(name,count,low,high,effort,rest,perSide=false,note='')=>({name,restSeconds:rest,targetRepsMin:low,targetRepsMax:high,targetRpe:effort,perSide,note,sets:Array.from({length:count},()=>({reps:low}))});
const FIVE_DAY_PRESETS=[
 {id:'five-upper',name:'Day 1 · Upper',tag:'Monday · Chest, back, shoulders and arms',moves:[
  targetMove('Bench press',3,6,8,8,150),targetMove('Barbell row',3,8,10,8,150),targetMove('Seated dumbbell press',3,8,10,8,120),targetMove('Wide-grip lat pulldown',3,8,12,8,120),targetMove('Barbell curl',2,8,12,8,90),targetMove('Triceps pushdown',2,10,15,8,90)]},
 {id:'five-lower',name:'Day 2 · Lower',tag:'Tuesday · Quads, hamstrings, calves and core',moves:[
  targetMove('Squat',3,6,8,7.5,180),targetMove('Romanian deadlift',3,8,10,7.5,150),targetMove('Leg press',2,10,12,8,120),targetMove('Seated leg curl',3,10,12,8,90),targetMove('Standing calf raise',3,10,15,8,90),targetMove('Cable crunch',3,10,15,8,60)]},
 {id:'five-push',name:'Day 3 · Push',tag:'Thursday · Chest, side delts and triceps',moves:[
  targetMove('Incline dumbbell press',3,8,10,8,120),targetMove('Chest press',3,10,12,8,120),targetMove('Cable chest fly',2,12,15,8.5,90),targetMove('Lateral raise',4,12,20,8.5,60),targetMove('Overhead rope triceps extension',3,10,15,8.5,90)]},
 {id:'five-pull',name:'Day 4 · Pull',tag:'Friday · Back, rear delts and biceps',moves:[
  targetMove('Pull-up',3,6,10,8,150,false,'Use band or machine assistance if you cannot complete six controlled repetitions.'),targetMove('Chest-supported row',3,8,12,8,120),targetMove('Seated cable row',2,10,12,8,120),targetMove('Face pull',3,12,20,8,60),targetMove('Incline dumbbell curl',3,10,12,8.5,90),targetMove('Hammer curl',2,10,12,8.5,90)]},
 {id:'five-legs',name:'Day 5 · Legs',tag:'Saturday · Glutes, quads, hamstrings and calves',moves:[
  targetMove('Hip thrust',3,8,12,8,120),targetMove('Bulgarian split squat',3,8,12,7.5,120,true),targetMove('Leg extension',3,10,15,8.5,90),targetMove('Lying leg curl',3,10,15,8.5,90),targetMove('Standing calf raise',3,10,15,8.5,90)]}
].map(p=>({...p,category:FIVE_DAY_CATEGORY}));
const PRESETS=[...FIVE_DAY_PRESETS,...PRESET_DATA.map((r,i)=>({id:'p'+i,category:r[0],name:r[1],tag:r[2],moves:r[3].split(';')}))];
// Approximate typical edible portions per 100 g, rounded; not a verified branded-food database.
// Values ordered kcal, protein, carbohydrates, fat, dietary fibre.
const FOOD_GROUPS={
 'Meat & poultry':[
 ['Chicken breast, cooked',165,31,0,3.6,0],['Chicken breast, raw',120,22.5,0,2.6,0],['Chicken thigh, cooked skinless',209,26,0,10.9,0],['Chicken drumstick, cooked',185,28,0,8,0],['Turkey breast, roasted',147,30,0,2.1,0],['Beef steak, lean cooked',210,29,0,10,0],['Beef mince, lean cooked',217,26,0,12,0],['Beef mince, raw 10% fat',176,20,0,10,0],['Lamb leg, cooked lean',191,28,0,8,0],['Lamb mince, cooked',283,25,0,20,0],['Chicken kebab, grilled',180,26,2,7.5,0],['Beef kebab, grilled',225,25,2,13,0],['Chicken schnitzel, cooked',245,20,15,12,1]],
 'Fish & seafood':[
 ['Salmon, cooked',206,22,0,12.4,0],['Tuna, canned in water drained',116,25.5,0,.8,0],['Tuna, cooked',184,30,0,6.3,0],['White fish, cooked',105,23,0,.9,0],['Barramundi, cooked',124,24,0,3,0],['Prawns, cooked',99,24,.2,.3,0],['Sardines, canned in oil drained',208,24.6,0,11.5,0],['Mackerel, cooked',262,24,0,18,0],['Fish fingers, cooked',230,13,22,10,1]],
 'Eggs & dairy':[
 ['Egg, whole cooked',155,12.6,1.1,10.6,0],['Egg white, cooked',52,10.9,.7,.2,0],['Greek yoghurt, plain nonfat',59,10.2,3.6,.4,0],['Greek yoghurt, plain full fat',97,9,4,5,0],['Plain yoghurt, low fat',63,5.3,7,1.6,0],['Cottage cheese, low fat',82,11.1,3.4,2.3,0],['Cheddar cheese',403,24.9,1.3,33.1,0],['Feta cheese',264,14.2,4.1,21.3,0],['Mozzarella',280,22,2.2,21,0],['Labneh, plain',180,7,6,14,0]],
 'Rice, bread & grains':[
 ['White rice, cooked',130,2.7,28.2,.3,.4],['Brown rice, cooked',123,2.7,25.6,1,1.6],['Basmati rice, cooked',121,3.5,25,.4,.7],['White rice, dry',365,7.1,80,.7,1.3],['Rolled oats, dry',379,13.2,67.7,6.5,10.1],['Oat porridge, water cooked',71,2.5,12,.9,1.7],['Pasta, cooked',158,5.8,30.9,.9,1.8],['Pasta, dry',371,13,74,1.5,3.2],['Wholemeal bread',247,13,41,3.4,6.8],['White bread',266,8.9,49.4,3.3,2.7],['Sourdough bread',272,10.8,51,2.4,2.4],['Pita bread',275,9.1,55.7,1.2,2.2],['Flatbread, lavash',277,9,56,1.3,2.5],['Tortilla, flour',312,8.3,52,8.3,3.3],['Quinoa, cooked',120,4.4,21.3,1.9,2.8],['Couscous, cooked',112,3.8,23.2,.2,1.4],['Bulgur, cooked',83,3.1,18.6,.2,4.5],['Rice cake, plain',387,8.2,81.5,2.8,4.2]],
 'Beans & vegetarian':[
 ['Lentils, cooked',116,9,20.1,.4,7.9],['Chickpeas, cooked',164,8.9,27.4,2.6,7.6],['Kidney beans, cooked',127,8.7,22.8,.5,6.4],['Black beans, cooked',132,8.9,23.7,.5,8.7],['White beans, cooked',139,9.7,25.1,.4,6.3],['Edamame, cooked',121,11.9,8.9,5.2,5.2],['Tofu, firm',144,17.3,2.8,8.7,2.3],['Tempeh',192,20.3,7.6,10.8,3.9],['Hummus',166,7.9,14.3,9.6,6],['Baked beans, canned',94,4.8,15.7,.6,4.1],['Falafel, fried',333,13.3,31.8,17.8,4.9]],
 'Vegetables':[
 ['Potato, boiled',87,1.9,20.1,.1,1.8],['Sweet potato, baked',90,2,20.7,.2,3.3],['Broccoli, cooked',35,2.4,7.2,.4,3.3],['Carrot, raw',41,.9,9.6,.2,2.8],['Tomato, raw',18,.9,3.9,.2,1.2],['Cucumber, raw',15,.7,3.6,.1,.5],['Spinach, raw',23,2.9,3.6,.4,2.2],['Lettuce, raw',15,1.4,2.9,.2,1.3],['Green beans, cooked',35,1.9,7.9,.3,3.2],['Peas, cooked',84,5.4,15.6,.2,5.5],['Corn, cooked',96,3.4,21,1.5,2.4],['Mushrooms, cooked',28,2.2,5.3,.5,2.2],['Capsicum, raw',31,1,6,.3,2.1],['Onion, raw',40,1.1,9.3,.1,1.7],['Pumpkin, cooked',20,.7,4.9,.1,1.1],['Cauliflower, cooked',23,1.8,4.1,.5,2.3],['Zucchini, cooked',15,1.1,2.7,.4,1],['Eggplant, cooked',35,.8,8.7,.2,2.5],['Mixed vegetables, cooked',65,3,13,.5,4]],
 'Fruit':[
 ['Banana',89,1.1,22.8,.3,2.6],['Apple, with skin',52,.3,13.8,.2,2.4],['Orange',47,.9,11.8,.1,2.4],['Mandarin',53,.8,13.3,.3,1.8],['Grapes',69,.7,18.1,.2,.9],['Strawberries',32,.7,7.7,.3,2],['Blueberries',57,.7,14.5,.3,2.4],['Blackberries, raw',43,1.4,9.6,.5,5.3],['Mango',60,.8,15,.4,1.6],['Kiwi fruit',61,1.1,14.7,.5,3],['Pear',57,.4,15.2,.1,3.1],['Watermelon',30,.6,7.6,.2,.4],['Pineapple',50,.5,13.1,.1,1.4],['Dates, dried',282,2.5,75,.4,8],['Avocado',160,2,8.5,14.7,6.7]],
 'Nuts, fats & extras':[
 ['Almonds',579,21.2,21.6,49.9,12.5],['Walnuts',654,15.2,13.7,65.2,6.7],['Pistachios',560,20.2,27.2,45.3,10.6],['Cashews',553,18.2,30.2,43.9,3.3],['Peanuts',567,25.8,16.1,49.2,8.5],['Peanut butter',588,25,20,50,6],['Chia seeds',486,16.5,42.1,30.7,34.4],['Flaxseed',534,18.3,28.9,42.2,27.3],['Olive oil',884,0,0,100,0],['Butter',717,.9,.1,81.1,0],['Honey',304,.3,82.4,0,.2],['Dark chocolate, 70–85%',598,7.8,45.9,42.6,10.9]],
 'Protein powders':[
 ['Whey protein powder, typical',400,77,10,6,0],['Whey isolate powder, typical',365,85,3,1.5,0],['Whey hydrolysate powder, typical',365,82,4,2,null],['Clear whey protein powder, typical',355,82,5,0,null],['Micellar casein powder, typical',370,77,8,2,null],['Mass gainer powder, rough estimate',375,15,75,1.5,null],['Milk protein blend, typical',380,77,9,3,null],['Plant protein powder, typical',390,75,10,7,3],['Pea protein powder, typical',380,80,5,4,null],['Soy protein isolate, typical',360,85,3,1,null],['Rice protein powder, typical',380,80,8,3,null],['Egg white protein powder, typical',370,83,5,.5,null],['Collagen peptides, typical',360,90,0,0,null]],
 // Non-food supplements: record actual powder amount. No nutrient profile assumed
 // from the name; isolated/free amino acids are not credited as dietary protein.
 'Supplements':[
 ['Creatine monohydrate',null,0,null,null,null],['Creatine HCl',null,0,null,null,null],['L-Glutamine',null,0,null,null,null],['BCAA (branched-chain amino acids)',null,0,null,null,null],['EAA (essential amino acids)',null,0,null,null,null],['Beta-alanine',null,0,null,null,null],['L-Citrulline',null,0,null,null,null],['Pre-workout blend (check label)',null,null,null,null,null],['Electrolyte powder (check label)',null,null,null,null,null]],
 // Drinks are approximate per 100 mL, not a conversion from 100 g. Packaged drinks vary by brand.
 'Drinks':[
 ['Water',0,0,0,0,0],['Orange juice, 100%',44,.8,10,.2,.2],['Apple juice, 100%',46,.1,11,.1,.1],['Pineapple juice, 100%',53,.4,12.8,.1,.2],['Grape juice, 100%',62,.4,15,.1,.2],['Carrot juice',40,.9,9.3,.2,.8],['Tomato juice',17,.8,3.5,.1,.4],['Milk, full cream',64,3.3,4.9,3.5,0],['Milk, skim',35,3.5,5.1,.1,0],['Milk, reduced fat',46,3.5,5,1.4,0],['Soy milk, unsweetened',36,3.3,1.5,1.8,.6],['Almond milk, unsweetened',15,.5,.3,1.2,.3],['Oat milk, typical',47,1,7,1.5,.8],['Chocolate milk',83,3.3,11,3,0],['Coffee, brewed black',1,.1,0,0,0],['Tea, brewed plain',1,0,0,0,0],['Coconut water, unsweetened',19,.2,4.1,.1,0],['Protein shake, ready to drink (typical)',42,7.5,1.9,.4,null],['Fruit smoothie, typical',60,.7,13,.3,1.4]],
 'Common mixed meals (rough)':[
 ['Chicken and rice, cooked mix',156,13,19,3,1],['Beef and rice, cooked mix',190,12,20,7,1],['Lentil rice, cooked mix',138,5.8,24,2.1,3.2],['Ghormeh sabzi, stew only',140,9,8,8,2],['Gheimeh, stew only',145,9,11,7,2],['Fesenjan, stew only',230,10,12,16,2],['Chicken biryani',170,8,23,5,1.4],['Chicken wrap',220,12,24,8,2],['Beef burger, assembled',250,14,25,11,2],['Mixed salad, no dressing',25,1.3,5,.3,2],['Vegetable soup',48,2,8,1,2],['Pizza, cheese',266,11,33,10,2],['French fries',312,3.4,41,15,3.8],['Omelette, plain',154,10.6,.6,12,0]]
};
const FOODS=Object.entries(FOOD_GROUPS).flatMap(([group,rows])=>rows.map(([name,kcal,protein,carbs,fat,fiber])=>({name,group,kcal,protein,carbs,fat,fiber,unit:group==='Drinks'?'mL':'g',supplement:group==='Supplements'})));
function estimateFood(food,amount){if(!food||!Number.isFinite(amount)||amount<=0||amount>10000)return null;return Object.fromEntries(['kcal','protein','carbs','fat','fiber'].map(k=>[k,food[k]==null?null:Math.round(food[k]*amount/100*10)/10]));}
