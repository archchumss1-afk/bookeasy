// Escapes user input before using it inside a RegExp (prevents regex injection)
export default (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
