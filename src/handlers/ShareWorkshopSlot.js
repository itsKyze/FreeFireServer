'use strict';
// Compatibility alias: all Workshop behavior is implemented centrally.
const entry = require('./WorkshopEndpoints').endpoints.find(x => x.endpoint === 'ShareWorkshopSlot');
if (!entry) throw new Error('Missing central Workshop handler: ShareWorkshopSlot');
module.exports = entry;
