import {content} from "../../../../seed/seed.json";
export const clients = content.clients.map(item => item.data);
export const quotes = content.testimonials.map(item => item.data);
