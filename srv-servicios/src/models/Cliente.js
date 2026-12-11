export class Cliente {
  #nombre; #documento; #direccion; #ciudad;
  constructor({nombre,documento,direccion,ciudad}){this.nombre=nombre;this.documento=documento;this.direccion=direccion;this.ciudad=ciudad;}
  get nombre(){return this.#nombre;} set nombre(v){if(typeof v!=='string'||!v.trim()||v.length>120)throw new Error('Nombre inválido');this.#nombre=v.trim();}
  get documento(){return this.#documento;} set documento(v){if(typeof v!=='string'||!v.trim()||v.length>40)throw new Error('Documento inválido');this.#documento=v.trim();}
  get direccion(){return this.#direccion;} set direccion(v){if(typeof v!=='string'||!v.trim()||v.length>200)throw new Error('Dirección inválida');this.#direccion=v.trim();}
  get ciudad(){return this.#ciudad;} set ciudad(v){if(typeof v!=='string'||!v.trim()||v.length>100)throw new Error('Ciudad inválida');this.#ciudad=v.trim();}
}
