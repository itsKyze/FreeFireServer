package main

import (
	"libmadoka/match-server/message"
)

// shoptraining.go — kiosco de entrenamiento: TODO GRATIS, sin monedas.
//
// Catálogo completo del rack: las 16 armas CS + Groza + M4A1, blindaje,
// arrojadizas y apoyo, todo a precio 0. La compra (326/408) regala sin cobrar
// y la billetera de entrenamiento es infinita por diseño, así que el precio
// solo se muestra (0 = gratis).
//
// NOTA: filtros estilo CS (1 arma, 2 blindaje, 4 arrojadiza), límites
// originales y sin Bonus: la combinación que más contenido mostró en NEW.
func trainingFreeCatalogue() []message.ShopItem {
	return []message.ShopItem{
		// All weapons appear together in the NEW tab (Filter 1).
		{ItemID: 33, Price: 0, Filter: 1}, // AN94
		{ItemID: 24, Price: 0, Filter: 1}, // Famas
		{ItemID: 6, Price: 0, Filter: 1},  // AK
		{ItemID: 12, Price: 0, Filter: 1}, // SCAR
		{ItemID: 14, Price: 0, Filter: 1}, // Groza
		{ItemID: 2, Price: 0, Filter: 1},  // M4A1

		// Snipers — same NEW tab.
		{ItemID: 21, Price: 0, Filter: 1}, // Kar98k
		{ItemID: 4, Price: 0, Filter: 1},  // AWM

		// Pistols — same NEW tab.
		{ItemID: 10, Price: 0, Filter: 1}, // G18
		{ItemID: 25, Price: 0, Filter: 1}, // M500
		{ItemID: 9, Price: 0, Filter: 1},  // Desert Eagle

		// SMGs — same NEW tab.
		{ItemID: 8, Price: 0, Filter: 1},  // MP5
		{ItemID: 7, Price: 0, Filter: 1},  // UMP
		{ItemID: 32, Price: 0, Filter: 1}, // P90
		{ItemID: 15, Price: 0, Filter: 1}, // MP40
		{ItemID: 43, Price: 0, Filter: 1}, // Thompson
		{ItemID: 88, Price: 0, Filter: 1}, // MAC-10

		// Shotguns — same NEW tab.
		{ItemID: 5, Price: 0, Filter: 1},  // M1014
		{ItemID: 41, Price: 0, Filter: 1}, // M1887

		// Armour / support / throwables (tab 7).
		{ItemID: 302, Price: 0, Filter: 7},                 // level 2 vest
		{ItemID: 305, Price: 0, Filter: 7},                 // level 2 helmet
		{ItemID: 303, Price: 0, Filter: 7},                 // level 3 vest
		{ItemID: 106, Price: 0, Filter: 7},                 // repair kit
		{ItemID: 601, Price: 0, Filter: 7, Limitation: 1},  // frag grenade
		{ItemID: 1201, Price: 0, Filter: 7, Limitation: 3}, // gloo wall
		{ItemID: 709, Price: 0, Filter: 7, Limitation: 2},  // mushroom
	}
}
