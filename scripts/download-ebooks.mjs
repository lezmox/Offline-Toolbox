import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const EBOOKS_DIR = path.join(ROOT_DIR, 'data', 'ebooks');
const BOOKS_DIR = path.join(EBOOKS_DIR, 'books');

fs.mkdirSync(BOOKS_DIR, { recursive: true });

const CATEGORIES = [
  { name: 'Medical & Health', group: 'Health', description: 'Home medical manuals, nursing, herbal remedies, and maternal care.' },
  { name: 'Farming & Livestock', group: 'Agriculture', description: 'Crop cultivation, vegetable gardening, beekeeping, composting, dairy & poultry.' },
  { name: 'Food Preservation', group: 'Food', description: 'Canning, drying, curing, pickling, root storage, and off-grid cookbooks.' },
  { name: 'Construction & Carpentry', group: 'Shelter', description: 'Woodwork joints, dwelling construction, carpentry, and rustic structures.' },
  { name: 'Trades & Smithing', group: 'Crafts', description: 'Blacksmithing, practical forging, and traditional household skills.' },
  { name: 'Engineering & Electrical', group: 'Engineering', description: 'Electrical engineering guides, circuits, generators, and machinery.' },
  { name: 'Wilderness & Woodcraft', group: 'Survival', description: 'Campcraft, woodcraft, bushcraft, and classic scouting manuals.' },
  { name: 'Comms & Radio', group: 'Comms', description: 'Amateur radio handbooks, antennas, Morse, and field communications.' },
  { name: 'Science & Botany', group: 'Science', description: 'Botany, chemistry, plant identification, and foundational science references.' },
  { name: 'Mathematics & Astronomy', group: 'Science', description: 'Arithmetic, algebra, calculus, practical astronomy, and celestial navigation.' },
  { name: 'Education & History', group: 'Education', description: 'Classic McGuffey primers, readers, and world history for offline education.' },
];

const BOOKS = [
  // Medical & Health
  { id: 'pg-27943', pgId: 27943, title: 'The Home Medical Library, Volume 1', author: 'Kenelm Winslow', category: 'Medical & Health', summary: 'Foundational first aid, emergency treatment, infectious diseases, and household medicine.' },
  { id: 'pg-70887', pgId: 70887, title: 'The Mothercraft Manual', author: 'Mary L. Read', category: 'Medical & Health', summary: 'Practical guide to maternal care, infant health, nutrition, and home nursing.' },
  { id: 'pg-54568', pgId: 54568, title: 'A Handbook of Invalid Cooking', author: 'Mary A. Boland', category: 'Medical & Health', summary: 'Clinical nutrition and restorative meal preparation for nurses and caretakers.' },
  { id: 'pg-19352', pgId: 19352, title: 'Herbal Simples Approved for Modern Uses of Cure', author: 'William Thomas Fernie', category: 'Medical & Health', summary: 'Compendium of traditional medicinal herbs, infusions, poultices, and botanical remedies.' },
  { id: 'pg-49513', pgId: 49513, title: 'The Complete Herbal', author: 'Nicholas Culpeper', category: 'Medical & Health', summary: 'Classic reference of medicinal plants, botanical descriptions, and historical preparations.' },
  { id: 'pg-79304', pgId: 79304, title: 'What to Do in Cases of Accidents and Emergencies', author: 'J. B. Lawrence', category: 'Medical & Health', summary: 'Immediate first-aid symptoms, emergency treatment, and poison remedies and antidotes for family use.' },

  // Farming & Livestock
  { id: 'pg-51813', pgId: 51813, title: "The Bee-keeper's Manual", author: 'Henry Taylor', category: 'Farming & Livestock', summary: 'Practical management of honeybees, hives, swarms, honey extraction, and seasonal care.' },
  { id: 'pg-16744', pgId: 16744, title: "Pratt's Practical Pointers on Livestock & Poultry", author: 'Pratt Food Co.', category: 'Farming & Livestock', summary: 'Husbandry, feeding, shelter, and disease care for cattle, swine, sheep, horses, and poultry.' },
  { id: 'pg-8502', pgId: 8502, title: 'Common Diseases of Farm Animals', author: 'Robert Alexander Craig', category: 'Farming & Livestock', summary: 'Practical veterinary manual covering livestock diagnosis, wound care, sanitation, and animal diseases.' },
  { id: 'pg-39791', pgId: 39791, title: 'Farm Mechanics: Machinery and Its Use', author: 'Herbert A. Shearer', category: 'Farming & Livestock', summary: 'Practical agricultural engineering, farm buildings, machinery upkeep, and labor-saving tools.' },
  { id: 'pg-58592', pgId: 58592, title: 'Milch Cows and Dairy Farming', author: 'Charles L. Flint', category: 'Farming & Livestock', summary: 'Dairy cattle breeding, pasture management, milking, butter, and cheese production.' },
  { id: 'pg-4342', pgId: 4342, title: "Organic Gardener's Composting", author: 'Steve Solomon', category: 'Farming & Livestock', summary: 'Soil fertility, hot/cold composting ratios, humus building, and sustainable garden nutrition.' },
  { id: 'pg-9550', pgId: 9550, title: 'Manual of Gardening (2nd Edition)', author: 'L. H. Bailey', category: 'Farming & Livestock', summary: 'Comprehensive guide to vegetable beds, fruit trees, soil preparation, pruning, and propagation.' },
  { id: 'pg-67813', pgId: 67813, title: 'Field, Forest and Farm', author: 'Jean-Henri Fabre', category: 'Farming & Livestock', summary: 'Clear explanations of soils, grafting, crops, pests, forestry, and natural agriculture.' },
  { id: 'pg-16232', pgId: 16232, title: 'The Culture of Vegetables and Flowers From Seeds and Roots', author: 'Sutton & Sons', category: 'Farming & Livestock', summary: 'Complete seed-to-harvest handbook for root crops, brassicas, legumes, and year-round vegetables.' },

  // Food Preservation
  { id: 'pg-13775', pgId: 13775, title: 'Every Step in Canning: The Cold-Pack Method', author: 'Grace Viall Gray', category: 'Food Preservation', summary: 'Step-by-step home canning of fruits, vegetables, meats, soups, and sterilization schedules.' },
  { id: 'pg-59977', pgId: 59977, title: 'Canning, Freezing, Storing Garden Produce', author: 'USDA Bulletin', category: 'Food Preservation', summary: 'USDA guidance on pressure canning, water-bath processing, drying, and root-cellar storage.' },
  { id: 'pg-9939', pgId: 9939, title: 'Library of Cookery Vol. 5: Canning, Drying & Pickling', author: "Woman's Institute", category: 'Food Preservation', summary: 'Fruit drying, jelly making, pickling, brining, vinegar curing, and long-term pantry planning.' },
  { id: 'pg-1084', pgId: 1084, title: 'Recipes Tried and True', author: 'Ladies of First Presbyterian', category: 'Food Preservation', summary: 'Scratch cooking from basic staples: breads, soups, preserves, baking, and household staples.' },

  // Construction & Carpentry
  { id: 'pg-21531', pgId: 21531, title: 'Woodwork Joints: How Set Out, Made & Used', author: 'William Fairham', category: 'Construction & Carpentry', summary: 'Mortise-and-tenon, dovetail, scarf, housing, and structural timber joinery without power tools.' },
  { id: 'pg-43574', pgId: 43574, title: 'Carpentry and Woodwork', author: 'Edwin W. Foster', category: 'Construction & Carpentry', summary: 'Hand tool sharpening, framing, timber selection, workbench building, and structural carpentry.' },
  { id: 'pg-41668', pgId: 41668, title: 'Rustic Carpentry', author: 'Paul N. Hasluck', category: 'Construction & Carpentry', summary: 'Building shelters, fences, bridges, benches, and outbuildings from unmilled round timber.' },
  { id: 'pg-67636', pgId: 67636, title: 'Useful Arts in the Construction of Dwelling Houses', author: 'John W. Parker', category: 'Construction & Carpentry', summary: 'Foundations, masonry, bricklaying, lime mortar, framing, roofing, and plumbing basics.' },
  { id: 'pg-62312', pgId: 62312, title: 'Concrete Construction for the Home and the Farm', author: 'Atlas Portland Cement Co.', category: 'Construction & Carpentry', summary: 'Concrete mixing ratios, formwork, foundations, cisterns, walks, walls, and structural masonry.' },
  { id: 'pg-69285', pgId: 69285, title: 'A Manual of Face Brick Construction', author: 'American Face Brick Assoc.', category: 'Construction & Carpentry', summary: 'Bricklaying bonds, mortar formulation, wall reinforcement, arches, chimneys, and masonry craft.' },
  { id: 'pg-61880', pgId: 61880, title: 'The Construction of the Small House', author: 'H. Vandervoort Walsh', category: 'Construction & Carpentry', summary: 'Complete guide to framing, stone/brick masonry, roofing, insulation, heating, and plumbing.' },

  // Trades & Smithing
  { id: 'pg-69488', pgId: 69488, title: 'Practical Forging and Art Smithing', author: 'Thomas F. Googerty', category: 'Trades & Smithing', summary: 'Forge fire management, drawing out, upsetting, welding iron, hardening, and tempering tool steel.' },
  { id: 'pg-58318', pgId: 58318, title: 'The Blacksmith in Eighteenth-Century Williamsburg', author: 'Harold B. Gill', category: 'Trades & Smithing', summary: 'Traditional ironworking tools, bellows, coal/charcoal hearths, and repair of farm hardware.' },
  { id: 'pg-65120', pgId: 65120, title: "Harper's Household Handbook", author: 'Harper & Brothers', category: 'Trades & Smithing', summary: 'Practical manual for soapmaking, textiles, repair, cleaning, food storage, and home maintenance.' },
  { id: 'pg-53143', pgId: 53143, title: "Henley's Twentieth Century Formulas, Recipes and Processes", author: 'Gardner D. Hiscox', category: 'Trades & Smithing', summary: 'Encyclopedic workshop reference of adhesives, soaps, alloys, waterproofing, chemicals, and trade formulas.' },
  { id: 'pg-21534', pgId: 21534, title: 'Textiles and Clothing', author: 'Kate Heintz Watson', category: 'Trades & Smithing', summary: 'Natural fibers, spinning, weaving, hand sewing stitches, darning, mending, and garment making.' },
  { id: 'pg-31630', pgId: 31630, title: 'Hand-Loom Weaving: A Manual for School and Home', author: 'Mattie Phipps Todd', category: 'Trades & Smithing', summary: 'Building and warping simple looms, weave structures, natural dyeing, and home cloth production.' },
  { id: 'pg-13510', pgId: 13510, title: 'Knots, Splices and Rope Work', author: 'A. Hyatt Verrill', category: 'Trades & Smithing', summary: 'Complete handbook of bends, hitches, loops, splices, lashings, and load-bearing cordage.' },

  // Engineering & Electrical
  { id: 'pg-38384', pgId: 38384, title: 'Hawkins Electrical Guide, Vol. 1', author: 'N. Hawkins', category: 'Engineering & Electrical', summary: 'Electricity fundamentals, magnetism, circuits, batteries, dynamos, and wiring diagrams.' },
  { id: 'pg-49252', pgId: 49252, title: 'Hawkins Electrical Guide, Vol. 6', author: 'N. Hawkins', category: 'Engineering & Electrical', summary: 'Alternating current generators, transformers, induction, power distribution, and fault diagnosis.' },
  { id: 'pg-50846', pgId: 50846, title: 'Mechanics of the Household', author: 'E. S. Keene', category: 'Engineering & Electrical', summary: 'Domestic water supply, pumps, plumbing, heating systems, ventilation, and household mechanics.' },
  { id: 'pg-23319', pgId: 23319, title: 'Mechanical Drawing Self-Taught', author: 'Joshua Rose', category: 'Engineering & Electrical', summary: 'Applied geometry, shop projections, gear layout, and practical mechanical drafting.' },

  // Wilderness & Woodcraft
  { id: 'pg-34607', pgId: 34607, title: 'Woodcraft and Camping', author: 'George Washington Sears (Nessmuk)', category: 'Wilderness & Woodcraft', summary: 'Classic lightweight wilderness survival: shelters, campfires, axes, outdoor cooking, and navigation.' },
  { id: 'pg-44215', pgId: 44215, title: 'The Book of Camp-Lore and Woodcraft', author: 'Dan Beard', category: 'Wilderness & Woodcraft', summary: 'Fire-making without matches, council fires, camp kitchens, packing, tracking, and axe craft.' },
  { id: 'pg-28255', pgId: 28255, title: 'Shelters, Shacks and Shanties', author: 'Daniel Carter Beard', category: 'Wilderness & Woodcraft', summary: 'Practical wilderness shelter building from lean-tos and bark huts to log cabins and stone fireplaces.' },
  { id: 'pg-29558', pgId: 29558, title: 'Boy Scouts Handbook (First Edition)', author: 'Boy Scouts of America', category: 'Wilderness & Woodcraft', summary: 'Knots, signaling, tracking, first aid, tree/plant identification, compass work, and campcraft.' },
  { id: 'pg-40958', pgId: 40958, title: "The Seaman's Friend", author: 'Richard Henry Dana', category: 'Wilderness & Woodcraft', summary: 'Practical seamanship, maritime navigation, rigging, knots, weather reading, and vessel handling.' },

  // Comms & Radio
  { id: 'pg-6934', pgId: 6934, title: "The Radio Amateur's Hand Book", author: 'A. Frederick Collins', category: 'Comms & Radio', summary: 'Crystal and tube receivers, antennas, Morse code, wavelengths, and off-grid radio construction.' },

  // Science & Botany
  { id: 'pg-33757', pgId: 33757, title: 'The Elements of Botany', author: 'Joseph Y. Bergen', category: 'Science & Botany', summary: 'Plant anatomy, seed germination, photosynthesis, ecology, and botanical classification.' },
  { id: 'pg-39423', pgId: 39423, title: 'Manual of the Botany of the Northern United States', author: 'Asa Gray', category: 'Science & Botany', summary: 'Field flora key for identifying wild plants, trees, grasses, and native North American species.' },
  { id: 'pg-14474', pgId: 14474, title: 'The Chemical History of a Candle', author: 'Michael Faraday', category: 'Science & Botany', summary: 'Clear experimental introduction to combustion, gases, oxidation, water chemistry, and heat.' },
  { id: 'pg-30775', pgId: 30775, title: 'Elements of Chemistry', author: 'Antoine Laurent Lavoisier', category: 'Science & Botany', summary: 'Foundational chemistry of elements, conservation of mass, acids, salts, and laboratory apparatus.' },
  { id: 'pg-40706', pgId: 40706, title: 'An Introduction to the History of Science', author: 'Walter Libby', category: 'Science & Botany', summary: 'Core principles of physics, chemistry, astronomy, medicine, and scientific method.' },

  // Mathematics & Astronomy
  { id: 'pg-68662', pgId: 68662, title: 'Elements of Arithmetic', author: 'Augustus De Morgan', category: 'Mathematics & Astronomy', summary: 'Foundational arithmetic, fractions, decimals, ratios, proportions, and practical computation.' },
  { id: 'pg-38536', pgId: 38536, title: 'A Review of Algebra', author: 'Romeyn Henry Rivenburg', category: 'Mathematics & Astronomy', summary: 'Concise practical review of algebra: factoring, linear and quadratic equations, exponents, radicals, and progressions.' },
  { id: 'pg-53396', pgId: 53396, title: 'Practical Talks by an Astronomer', author: 'Harold Jacoby', category: 'Mathematics & Astronomy', summary: 'Celestial navigation at sea, finding time and latitude by stars, constellations, and eclipses.' },

  // Education & History
  { id: 'pg-35461', pgId: 35461, title: 'A Short History of the World', author: 'H. G. Wells', category: 'Education & History', summary: 'Concise world history spanning ancient civilizations, agriculture, science, and modern society.' },
  { id: 'pg-14642', pgId: 14642, title: "McGuffey's Eclectic Primer", author: 'William Holmes McGuffey', category: 'Education & History', summary: 'Foundational phonics, alphabet, and early reading lessons for children.' },
  { id: 'pg-14640', pgId: 14640, title: "McGuffey's First Eclectic Reader", author: 'William Holmes McGuffey', category: 'Education & History', summary: 'Grade 1 phonics, vocabulary building, and structured reading comprehension.' },
  { id: 'pg-14668', pgId: 14668, title: "McGuffey's Second Eclectic Reader", author: 'William Holmes McGuffey', category: 'Education & History', summary: 'Grade 2 reading passages, articulation, spelling, and everyday lessons.' },
  { id: 'pg-14766', pgId: 14766, title: "McGuffey's Third Eclectic Reader", author: 'William Holmes McGuffey', category: 'Education & History', summary: 'Grade 3 literature, grammar, elocution, and critical reading exercises.' },
];

function stripGutenbergBoilerplate(text) {
  const startMatch = text.match(/\*\*\*\s*START OF TH(?:IS|E) PROJECT GUTENBERG EBOOK[\s\S]*?\*\*\*/i);
  const endMatch = text.match(/\*\*\*\s*END OF TH(?:IS|E) PROJECT GUTENBERG EBOOK/i);
  let out = text;
  if (startMatch) out = out.slice(startMatch.index + startMatch[0].length);
  if (endMatch) {
    const endIdx = out.search(/\*\*\*\s*END OF TH(?:IS|E) PROJECT GUTENBERG EBOOK/i);
    if (endIdx > 0) out = out.slice(0, endIdx);
  }
  return out.replace(/\r\n/g, '\n').trim();
}

async function fetchBook(book) {
  const filename = `${book.id}.txt.gz`;
  const dest = path.join(BOOKS_DIR, filename);
  const legacyTxt = path.join(BOOKS_DIR, `${book.id}.txt`);
  if (fs.existsSync(legacyTxt)) {
    const raw = fs.readFileSync(legacyTxt);
    fs.writeFileSync(dest, zlib.gzipSync(raw, { level: 9 }));
    fs.unlinkSync(legacyTxt);
  }
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
    return { ...book, file: filename, format: 'txt', bytes: fs.statSync(dest).size, ok: true };
  }

  const urls = [
    `https://www.gutenberg.org/cache/epub/${book.pgId}/pg${book.pgId}.txt`,
    `https://www.gutenberg.org/files/${book.pgId}/${book.pgId}-0.txt`,
    `https://www.gutenberg.org/files/${book.pgId}/${book.pgId}.txt`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) continue;
      const raw = await res.text();
      if (raw.length < 1000) continue;
      const clean = stripGutenbergBoilerplate(raw);
      fs.writeFileSync(dest, zlib.gzipSync(Buffer.from(clean, 'utf8'), { level: 9 }));
      const bytes = fs.statSync(dest).size;
      console.log(`[book] ${book.title} (${(bytes / 1000).toFixed(0)} KB gz)`);
      return { ...book, file: filename, format: 'txt', bytes, ok: true };
    } catch {
      // try next mirror URL
    }
  }
  console.warn(`[warn] Could not download PG #${book.pgId}: ${book.title}`);
  return { ...book, file: filename, format: 'txt', bytes: 0, ok: false };
}

async function main() {
  const results = [];
  const queue = [...BOOKS];
  const worker = async () => {
    while (queue.length > 0) {
      const b = queue.shift();
      const r = await fetchBook(b);
      if (r.ok) results.push(r);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);

  // Preserve original curated order
  const orderMap = new Map(BOOKS.map((b, i) => [b.id, i]));
  results.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));

  const catalog = {
    generatedAt: new Date().toISOString(),
    categories: CATEGORIES,
    books: results.map(({ ok, ...rest }) => rest),
  };
  fs.writeFileSync(path.join(EBOOKS_DIR, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf8');
  const totalBytes = results.reduce((sum, b) => sum + b.bytes, 0);
  console.log(`[done] ${results.length}/${BOOKS.length} books ready (${(totalBytes / 1e6).toFixed(2)} MB total)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
