import axios from "axios";
import * as cheerio from "cheerio";
import { JSONFilePreset } from "lowdb/node";


const defaultData = { categories: [], products: [] };
const db = await JSONFilePreset("db.json", defaultData);

const url = "https://arduino.ua";
const link = '/prod6019-portativnii-mini-shtativ-waveshare-mini-tripod-360'
// Артикул
// Родительский артикул
// Название
// Алиас
// Бренд
// Раздел
// Дополнительные разделы
// Цена
// Старая цена
// Валюта
// Количество
// Наличие
// Отображать
// Короткое описание
// Описание товара
// Title
// Keywords
// Description
// Фото
// https://docs.google.com/spreadsheets/d/1Jx_jIeIk7Fu_unIQL3YCFl-_ZcZseVx5w5wYIjKK9pA/edit?gid=0#gid=0

async function parseProductInfo(link) {
  const response = await axios.get(url + link);
  const $ = cheerio.load(response.data);

  const productSku = link.split('-')[0].replace('/prod', '');
  const productName = $('h1').first().text().trim();
  const productPrice = Number.parseFloat($('#currentPrice').first().text().trim().replace(/^\D+/g, '')).toFixed(2);
  console.log($('.blockHead2 span a').last().attr('href'));
}

await parseProductInfo(link);