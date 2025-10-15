import axios from "axios";
import * as cheerio from "cheerio";
import { JSONFilePreset } from "lowdb/node";

const defaultData = { categories: [], products: [] };
const db = await JSONFilePreset("db.json", defaultData);

const url = "https://arduino.ua";

async function fetchProductsFromLInk(link) {
  const response = await axios.get(url + link)
  const $ = cheerio.load(response.data);

  $('.Categories li').each(async (i, elem) => {
    const link = $(elem).find('a').first();
    const productName = link.text().trim();
    const productUrl = link.attr('href');

    if (!db.data.products.find(p => p.url === productUrl) && productUrl) {
      db.data.products.push({ name: productName, url: productUrl })
    }
  });

  await db.write();
  await new Promise(r => setTimeout(r, 1000));

  const nextLink = $('#catcont > .servise a').last();
  if (nextLink && nextLink.text().trim() === 'наст >>' && nextLink.attr('href')) {
    console.log('has next', nextLink.attr('href') );
    await fetchProductsFromLInk(nextLink.attr('href'));
  }
}

async function parseProducts() {
  const categories = db.data.categories.filter(c => c.parent === null && c.subparent === null);
  for (const { url: categoryUrl } of categories) {
    await fetchProductsFromLInk(categoryUrl);
    await new Promise(r => setTimeout(r, 1000));
  }
}

await parseProducts();