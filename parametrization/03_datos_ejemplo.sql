-- Datos completamente ficticios para pruebas locales; cuenta_id es demostrativo.
-- Para verlos desde la API, cambia 999999 por el id de tu cuenta autenticada.
INSERT INTO servicios_publicos.cliente(cuenta_id,nombre,documento,direccion,ciudad)
SELECT 999999,'Cliente de demostración','DEMO-0001','Calle Falsa 123','Bogotá'
WHERE NOT EXISTS (SELECT 1 FROM servicios_publicos.cliente WHERE documento='DEMO-0001');
INSERT INTO servicios_publicos.servicio_contratado(cliente_id,tipo)
SELECT c.id,'Acueducto' FROM servicios_publicos.cliente c
WHERE c.documento='DEMO-0001' AND NOT EXISTS (SELECT 1 FROM servicios_publicos.servicio_contratado s WHERE s.cliente_id=c.id AND s.tipo='Acueducto' AND s.estado=1);
INSERT INTO servicios_publicos.consumo(servicio_id,periodo,fecha_lectura,cantidad,temperatura_prom,precipitacion_prom)
SELECT s.id,date_trunc('month',now())::date,current_date,12.5,18.2,1.4 FROM servicios_publicos.servicio_contratado s
JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE c.documento='DEMO-0001' AND s.tipo='Acueducto'
AND NOT EXISTS(SELECT 1 FROM servicios_publicos.consumo co WHERE co.servicio_id=s.id AND co.periodo=date_trunc('month',now())::date);
INSERT INTO servicios_publicos.factura(cliente_id,servicio_id,consumo_id,tarifa,valor_total)
SELECT c.id,s.id,co.id,4200,52500 FROM servicios_publicos.cliente c JOIN servicios_publicos.servicio_contratado s ON s.cliente_id=c.id
JOIN servicios_publicos.consumo co ON co.servicio_id=s.id WHERE c.documento='DEMO-0001' AND s.tipo='Acueducto'
AND NOT EXISTS(SELECT 1 FROM servicios_publicos.factura f WHERE f.consumo_id=co.id);
INSERT INTO servicios_publicos.pqrs(cliente_id,tipo,descripcion)
SELECT c.id,'sugerencia','Registro ficticio para revisar el flujo PQRS.' FROM servicios_publicos.cliente c
WHERE c.documento='DEMO-0001' AND NOT EXISTS(SELECT 1 FROM servicios_publicos.pqrs p WHERE p.cliente_id=c.id AND p.descripcion='Registro ficticio para revisar el flujo PQRS.');
