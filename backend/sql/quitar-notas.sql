-- Quita la tabla `notas` (las notas de la ventana «Notas»/«Mini diario», ya retirada).
-- OJO: borra todo lo que hubiera dentro y no se puede deshacer. Correr SOLO cuando el backend
-- sin /notas esté desplegado. (No confundir con `nota_pagina` ni con `diario_sesion`.)
drop table if exists public.notas;
