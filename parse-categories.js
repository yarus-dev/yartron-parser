import axios from "axios";
import * as cheerio from "cheerio";
import { JSONFilePreset } from "lowdb/node";

const defaultData = { categories: [], products: [] };
const db = await JSONFilePreset("db.json", defaultData);

const url = "https://arduino.ua/";

async function parseCategories() {
	const categories = [];
	const response = await axios(url);
	const $ = cheerio.load(response.data);
	$(".category-tree-full > ul > li").each(async (i, elem) => {
		const link = $(elem).find("a").first();

    const category = {
      name: link.text().trim(),
      url: link.attr("href").trim(),
      parent: null,
      subparent: null,
      fullname: link.text().trim()
    };

    db.data.categories.push(category);

    if ($(elem).find("ul").length > 0) {
      $(elem).find("ul").first().children("li").each((j, subElem) => {
        const subLink = $(subElem).find("a").first();

        const subCategory = {
          name: subLink.text().trim(),
          url: subLink.attr("href").trim(),
          parent: category.url,
          subperent: null,
          fullname: `${category.name}/${subLink.text().trim()}`
        };

        db.data.categories.push(subCategory);

        if ($(subElem).find("ul").length > 0) {
          $(subElem).find("ul").first().children("li").each((k, subSubElem) => {
            const subSubLink = $(subSubElem).find("a").first();
            
            console.log(`${category.name}/${subCategory.name}/${subSubLink.text().trim()}`)
            const subSubCategory = {
              name: subSubLink.text().trim(),
              url: subSubLink.attr("href").trim(),
              parent: category.url,
              subparent: subCategory.url,
              fullname: `${category.name}/${subCategory.name}/${subSubLink.text().trim()}`
            };

            db.data.categories.push(subSubCategory);
          });
        }
      });
    }
    
})
}

await parseCategories()
await db.write()