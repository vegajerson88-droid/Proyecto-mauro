import 'dotenv/config';
import {obtenerClima} from '../src/services/clima.js';
const periodo=new Date().toISOString().slice(0,10);
const clima=await obtenerClima('Bogotá',periodo);
console.log(`Promedio climático de ${periodo.slice(0,7)} en Bogotá:`,clima);
