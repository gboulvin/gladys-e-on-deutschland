# E.ON Deutschland

Sigue tu contrato de electricidad E.ON Deutschland en Gladys: lecturas, consumo, coste y saldo de pagos a cuenta.

## Importante: E.ON no tiene API pública

E.ON Deutschland no ofrece una API pública a sus clientes. Por eso la integración **no hace ninguna llamada a la nube**: introduces tu tarifa y tus lecturas, y el resto se calcula en local en Gladys. Nada sale de tu red doméstica.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **E.ON Deutschland** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** e introduce tu tarifa según tu contrato: precio por kWh, cuota fija mensual y pago a cuenta mensual (Abschlag), impuestos incluidos. El número de contrato es opcional. Después usa el botón **Registrar una lectura** cada vez que leas el contador y **Mostrar el resumen del contrato** para ver las cifras.

## Uso

El dispositivo **E.ON electricity contract** tiene cuatro sensores: índice del contador (kWh), consumo diario medio (kWh), coste desde la primera lectura (EUR) y saldo de pagos a cuenta (EUR, negativo si es probable un pago adicional). Añádelo a tus paneles. Hacen falta al menos dos lecturas para el consumo, el coste y el saldo.

## Escenas y paneles

**Desencadenantes**: _Lectura registrada_ (filtro por tendencia: por encima o por debajo de tu media) y _Los pagos no cubren ya el coste_ (una sola vez, cuando el saldo baja de cero). **Acciones**: _Registrar una lectura_ y _Obtener el resumen del contrato_, con las cifras como salidas. Una acción de escena nunca activa los desencadenantes, para evitar bucles. **Widget**: _Contrato E.ON_ muestra el índice, el saldo, la última lectura, el uso diario y el coste, con un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-e-on-deutschland/issues).
