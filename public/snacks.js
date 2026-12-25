// Ready-made opponents. Label values come from Open Food Facts (ODbL), where shoppers copy them
// from real packets, so they can differ from the packet in your hand.
export const SNACKS = [
  {
    id: 'noodles', name: 'Instant noodles', product: 'Maggi Masala Noodles', style: 'smooth',
    source: 'https://world.openfoodfacts.org/product/8901058000306',
    label: {
      ingredients: 'Noodles: Refined wheat flour (Maida), Palm oil, Iodized salt, Wheat gluten, Thickeners (508 & 412), Acidity regulators (501(i) & 500(i)) and Humectant (451(i)). Masala Tastemaker: Mixed spices (25.6%) (Onion powder, Coriander powder, Turmeric powder, Red chilli powder, Garlic powder, Cumin powder, Aniseed powder, Ginger powder, Fenugreek powder, Black pepper powder, Clove powder, Green cardamom powder & Nutmeg powder), Refined wheat flour (Maida), Hydrolysed groundnut protein, Sugar, Palm oil, Starch, Iodized salt, Thickener (508), Flavour enhancer (635), Toasted onion flakes, Acidity regulator (330), Colour (150d), Mineral and Wheat gluten.',
      sugar_g: 1.4, saturated_fat_g: 10, sodium_mg: 1029,
    },
  },
  {
    id: 'biscuits', name: 'Glucose biscuits', product: 'Parle-G', style: 'drama',
    source: 'https://world.openfoodfacts.org/product/8901719125478',
    label: {
      ingredients: 'Refined wheat flour (Maida) (68%), Sugar, Refined palm oil, Invert sugar syrup [Sugar, Citric acid], Iodised salt, Raising agents [503(ii), 500(ii)], Milk solids, Flour treatment agent [1101(ii)] and Emulsifier of vegetable origin [472e]. Contains added flavour (Artificial flavouring substances - Vanilla).',
      sugar_g: 25.5, saturated_fat_g: 6, sodium_mg: 296,
    },
  },
  {
    id: 'chips', name: 'Masala chips', product: 'Lay’s India’s Magic Masala', style: 'bully',
    source: 'https://world.openfoodfacts.org/product/8901491503020',
    label: {
      ingredients: 'Potato (83%), Edible vegetable oil, Seasoning (Spices and condiments, Maltodextrin, Iodised salt, Sugar, Flavour (Natural and nature identical flavouring substances), Edible vegetable oil (Sunflower oil, Palm oil), Flavour enhancers (627, 631)).',
      sugar_g: 1.6, saturated_fat_g: 14.9, sodium_mg: 677,
    },
  },
];
