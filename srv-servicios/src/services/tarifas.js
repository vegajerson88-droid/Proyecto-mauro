const rates={Acueducto:4200,Energía:780,Gas:1900};
export function tarifaPorTipo(tipo){if(!rates[tipo])throw Object.assign(new Error('Tipo de servicio inválido'),{status:400});return rates[tipo];}
