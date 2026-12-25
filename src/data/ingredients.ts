import type { Ingredient, IngredientCategory } from "@/lib/types";

/**
 * One ingredient per line:
 * slug | English | Hindi | aliases | shelf life in days | grams per piece | colour | flags
 * flags: d = dairy, r = grows underground (not Jain), e = egg, m = meat or fish, s = assumed in every kitchen
 */
const RAW: Record<IngredientCategory, string> = {
  vegetables: `
potato|Potato|आलू|aloo,alu,batata,bataka|21|120|#d9b36a|r
onion|Onion|प्याज़|pyaaz,pyaz,kanda,dungri|21|110|#b8557c|r
tomato|Tomato|टमाटर|tamatar,tameta|6|90|#d9402e|
green-chilli|Green chilli|हरी मिर्च|hari mirch,mirchi,marcha,chilli,chili,chile|10|5|#4f9a3a|
ginger|Ginger|अदरक|adrak,aadu|18|20|#d8b878|r
garlic|Garlic|लहसुन|lehsun,lasan,lahsun|30|4|#eee3cc|r
coriander-leaves|Coriander leaves|हरा धनिया|dhania,kothmir,kothimbir,cilantro|5|0|#3f8f3c|
curry-leaves|Curry leaves|कढ़ी पत्ता|kadi patta,limdo,meetha neem|8|0|#2f7a3a|
mint|Mint|पुदीना|pudina,fudino|5|0|#4fa35a|
spinach|Spinach|पालक|palak|3|0|#2c7a3b|
methi|Fenugreek leaves|मेथी|methi,kasuri fresh,fenugreek|3|0|#4b8b35|
cauliflower|Cauliflower|फूलगोभी|gobi,phool gobi,gobhi,flower|6|600|#efe8d2|
cabbage|Cabbage|पत्तागोभी|patta gobi,band gobi,kobi|14|700|#b6d58a|
carrot|Carrot|गाजर|gajar|14|70|#ea7a27|r
peas|Green peas|मटर|matar,mutter,mattar,vatana,frozen peas|5|0|#6dae3e|
capsicum|Capsicum|शिमला मिर्च|shimla mirch,bell pepper|8|120|#3f9b45|
eggplant|Brinjal|बैंगन|baingan,brinjal,ringan,vangi,aubergine|5|250|#5d2f6e|
okra|Okra|भिंडी|bhindi,lady finger,bhinda|4|10|#5c9440|
bottle-gourd|Bottle gourd|लौकी|lauki,dudhi,ghiya|8|600|#a9cf83|
french-beans|French beans|फली|fansi,farasbi,beans,green beans|5|0|#5aa04a|
drumstick|Drumstick|सहजन|sahjan,saragva,moringa|6|40|#6f9a4b|
pumpkin|Pumpkin|कद्दू|kaddu,kolu,bhopla|20|0|#e8942f|
mushroom|Mushroom|मशरूम|khumb,button mushroom|4|15|#d8c9b4|
beetroot|Beetroot|चुकंदर|chukandar,beet|14|120|#8e1f45|r
radish|Radish|मूली|mooli,muli,mula|8|120|#f1ece4|r
cucumber|Cucumber|खीरा|kheera,kakdi|6|180|#8fc471|
sweet-corn|Sweet corn|मक्का|makai,bhutta,corn|4|0|#f3c93b|
spring-onion|Spring onion|हरा प्याज़|hara pyaaz,lili dungri|5|15|#7dbb58|r
sweet-potato|Sweet potato|शकरकंद|shakarkandi,ratalu|18|150|#c5683c|r
yam|Purple yam|रतालू|ratalu,kand,suran,jimikand|18|0|#7a4a83|r
raw-banana|Raw banana|कच्चा केला|kacha kela,kachu kelu|6|120|#8fb050|
surti-papdi|Flat beans|सेम फली|papdi,valor,sem,surti papdi|5|0|#74ad4a|
bitter-gourd|Bitter gourd|करेला|karela|6|80|#5e9a3c|
ridge-gourd|Ridge gourd|तोरई|turai,turiya,tori|6|200|#7dae5a|`,
  fruit: `
lemon|Lemon|नींबू|nimbu,limbu,lime|18|45|#f4d63c|
coconut|Fresh coconut|नारियल|nariyal,nariyel,grated coconut|6|0|#f6f1e8|
banana|Banana|केला|kela,kelu|4|110|#f5d65a|
raw-mango|Raw mango|कच्चा आम|kairi,kacha aam,keri|8|180|#9dc24f|
pomegranate|Pomegranate|अनार|anar,dadam|14|250|#b3203a|`,
  dals: `
toor-dal|Toor dal|अरहर दाल|arhar,dal,daal,tur,tuver,pigeon pea|180|0|#e9b63f|
moong-dal|Yellow moong dal|मूंग दाल|mung,moong,mag ni dal|180|0|#f0cd5a|
whole-moong|Whole green moong|साबुत मूंग|sabut moong,mag,green gram|180|0|#6f8f3c|
chana-dal|Chana dal|चना दाल|bengal gram,split chickpea|180|0|#e5a93b|
masoor-dal|Masoor dal|मसूर दाल|red lentil,lal dal|180|0|#e88a52|
urad-dal|White urad dal|उड़द दाल|urad,adad,black gram split|180|0|#f1e9d6|
black-urad|Whole black urad|साबुत उड़द|kali dal,sabut urad,maa ki dal|180|0|#3a3331|
rajma|Rajma|राजमा|kidney beans,red beans|240|0|#7f2629|
chickpeas|Kabuli chana|काबुली चना|chole,chana,chhole,chickpea,garbanzo|240|0|#e3c48d|
moth-sprouts|Moth bean sprouts|मटकी|matki,moth,sprouts,mixed sprouts|3|0|#a7793f|
peanuts|Peanuts|मूंगफली|moongphali,sing,shengdana,groundnut|90|0|#c98a4b|
soya-chunks|Soya chunks|सोया बड़ी|nutrela,soya badi,meal maker|180|0|#c6a26a|`,
  grains: `
rice|Rice|चावल|chawal,chokha,basmati,bhaat raw|240|0|#f5f1e6|
atta|Wheat flour|गेहूं का आटा|atta,gehu,wheat,ghau no lot,chapati flour|90|0|#dcc094|
besan|Besan|बेसन|gram flour,chickpea flour,chana no lot|90|0|#f0c94f|
maida|Maida|मैदा|all purpose flour,refined flour|120|0|#f7f2e6|
rava|Rava / Sooji|सूजी|suji,sooji,semolina,ravo|90|0|#f0e0b4|
poha|Poha|पोहा|flattened rice,pauva,chivda,aval|90|0|#f3ead4|
vermicelli|Vermicelli|सेवई|semiya,sevai,sev vermicelli|120|0|#e6c98b|
sabudana|Sabudana|साबूदाना|sago,tapioca pearls|180|0|#f4f1ea|
rice-flour|Rice flour|चावल का आटा|chawal ka atta,chokha no lot|90|0|#f8f5ec|
batter|Idli-dosa batter|इडली डोसा बैटर|idli batter,dosa batter,khiru|3|0|#f3ecdc|
bread|Bread|ब्रेड|double roti,bread slices,stale bread|4|28|#d9a566|
pav|Pav|पाव|pav bun,ladi pav,bun|3|40|#d79a55|
sev|Sev|सेव|bhujia,namkeen,ratlami sev|60|0|#e8b030|
farsan|Farsan|फरसाण|mixture,chivda mix,misal farsan|60|0|#d59a35|
dalia|Broken wheat|दलिया|dalia,lapsi,fada|120|0|#cfa565|`,
  leftovers: `
cooked-rice|Leftover rice|बचे हुए चावल|cooked rice,bhaat,basi chawal,leftover chawal|2|0|#faf6ea|
leftover-roti|Leftover roti|बासी रोटी|basi roti,roti,chapati,phulka,rotli,poli|2|35|#dcb67c|
leftover-dal|Leftover dal|बची हुई दाल|cooked dal,basi dal|2|0|#e7b245|`,
  dairy: `
milk|Milk|दूध|doodh,dudh|3|0|#fbfaf6|d
curd|Curd|दही|dahi,yogurt,yoghurt|5|0|#f9f7f0|d
paneer|Paneer|पनीर|cottage cheese|4|0|#faf3df|d
butter|Butter|मक्खन|makhan,maska,amul butter|60|0|#f7dc7a|d
cream|Fresh cream|मलाई|malai,cream|4|0|#fbf4e4|d
ghee|Ghee|घी|desi ghee,clarified butter|180|0|#f2c94d|d
cheese|Cheese|चीज़|cheez,cheese cube|21|20|#f4c542|d`,
  protein: `
egg|Egg|अंडा|anda,eggs,inda|21|50|#f3ddc0|e
chicken|Chicken|चिकन|murgh,murg,kukdi|2|0|#eab59c|m
mutton|Mutton|मटन|gosht,lamb,goat|2|0|#a9483f|m
keema|Keema|कीमा|mince,kheema,minced meat|1|0|#b45a4c|m
fish|Fish|मछली|machli,machhi,rohu,surmai|1|0|#a9b8bd|m
prawns|Prawns|झींगा|jhinga,shrimp,kolambi|1|0|#ee9672|m`,
  spices: `
salt|Salt|नमक|namak,mithu|720|0|#f4f4f4|s
oil|Cooking oil|तेल|tel,mustard oil,groundnut oil|180|0|#eec23f|s
turmeric|Turmeric|हल्दी|haldi|360|0|#eaa400|s
chilli-powder|Red chilli powder|लाल मिर्च|lal mirch,kashmiri mirch|360|0|#c22a1c|s
cumin|Cumin seeds|जीरा|jeera,jiru|360|0|#8a6236|s
mustard-seeds|Mustard seeds|राई|rai,sarson,mohri|360|0|#4a3326|s
coriander-powder|Coriander powder|धनिया पाउडर|dhania powder,dhana|360|0|#a9854b|s
garam-masala|Garam masala|गरम मसाला|garam masalo|360|0|#6d4426|s
hing|Hing|हींग|asafoetida,heeng|360|0|#d9b565|s
sugar|Sugar|चीनी|cheeni,shakkar,khand|720|0|#ffffff|s
jaggery|Jaggery|गुड़|gud,gol,gur|180|0|#b97a2c|
tamarind|Tamarind|इमली|imli,amli|360|0|#6b3a22|
black-pepper|Black pepper|काली मिर्च|kali mirch,mari|360|0|#3a332f|
whole-spices|Whole garam masala|खड़े मसाले|bay leaf,tej patta,cinnamon,dalchini,clove,laung,cardamom,elaichi|360|0|#7b5230|
dried-chilli|Dried red chilli|सूखी लाल मिर्च|sukhi lal mirch,byadgi|360|0|#9c1d18|
kasuri-methi|Kasuri methi|कसूरी मेथी|dried fenugreek|360|0|#6f7d3a|
ajwain|Ajwain|अजवाइन|carom,ajmo|360|0|#8e7344|
fennel|Fennel seeds|सौंफ|saunf,variyali|360|0|#9aa552|
sesame|Sesame seeds|तिल|til,tal|180|0|#eee2c4|
amchur|Amchur|अमचूर|dry mango powder|360|0|#b98f55|
sambar-powder|Sambar powder|सांभर मसाला|sambhar masala|240|0|#b4552a|
chole-masala|Chole masala|छोले मसाला|chana masala powder|240|0|#7b4526|
pav-bhaji-masala|Pav bhaji masala|पाव भाजी मसाला|pavbhaji masala|240|0|#a63d22|
goda-masala|Goda masala|गोडा मसाला|kala masala,misal masala|240|0|#5b3a27|
biryani-masala|Biryani masala|बिरयानी मसाला|pulao masala|240|0|#8a4b28|
cashews|Cashews|काजू|kaju|120|0|#efdcb5|
coconut-milk|Coconut milk|नारियल का दूध|nariyal doodh|3|0|#faf8f2|
kokum|Kokum|कोकम|aamsul,bhirand|360|0|#5a1f3a|
fruit-salt|Fruit salt|ईनो|eno,baking soda,soda|360|0|#f6f6f6|
soy-sauce|Soy sauce|सोया सॉस|soya sauce|360|0|#3b2620|
ketchup|Tomato ketchup|टमाटर सॉस|sauce,tomato sauce|90|0|#c9301f|`,
};

export const ingredients: Ingredient[] = (Object.entries(RAW) as [IngredientCategory, string][]).flatMap(
  ([category, block]) =>
    block
      .trim()
      .split("\n")
      .map((line) => {
        const [slug, name, hi, aliases, shelf, grams, color, flags = ""] = line.split("|");
        return {
          slug,
          name,
          hi,
          aliases: aliases.split(",").map((a) => a.trim()).filter(Boolean),
          category,
          shelfDays: Number(shelf),
          pieceGrams: Number(grams),
          color,
          dairy: flags.includes("d"),
          root: flags.includes("r"),
          egg: flags.includes("e"),
          meat: flags.includes("m"),
          staple: flags.includes("s"),
        };
      }),
);

/** No prototype, so that a word like "constructor" from a shared link is not mistaken for an ingredient. */
export const ingredientMap: Record<string, Ingredient> = Object.assign(Object.create(null), Object.fromEntries(ingredients.map((i) => [i.slug, i])));
