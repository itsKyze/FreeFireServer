'use strict';
// Compatibility alias: all Workshop behavior is implemented centrally.
const entry = require('./WorkshopEndpoints').endpoints.find(x => x.endpoint === 'UpdateWorkshopBasicInfo');
if (!entry) throw new Error('Missing central Workshop handler: UpdateWorkshopBasicInfo');
module.exports = entry;
