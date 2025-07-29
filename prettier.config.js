/** @type {import('prettier').Config} */
module.exports = {
  semi: true,                 // Punto y coma al final de cada línea
  singleQuote: true,         // Comillas simples
  printWidth: 100,           // Máximo ancho por línea
  tabWidth: 2,               // Espacios por tabulación
  trailingComma: 'all',      // Coma al final en objetos/arrays
  bracketSpacing: true,      // Espacio entre llaves { foo: bar }
  arrowParens: 'avoid',      // Omite paréntesis si hay solo 1 parámetro arrow
};