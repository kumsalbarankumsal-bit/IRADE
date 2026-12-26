// Ekrana yazarken: artı sayının etrafındaki gereksiz parantezi kaldır. "(8) × (−9)" → "8 × (−9)". Çarpma anlamı taşıyan 3(8), (8)(9), f(8) olduğu gibi kalır.
export const bosPar = (s, bas = true) => s.replace(/(^|[+\-−×÷*·=] ?)\((\d+(?:[.,]\d+)?)\)(?=$| ?[+\-−×÷*·=])/g, (m, a, b) => a === '' && !bas ? m : a + b);
