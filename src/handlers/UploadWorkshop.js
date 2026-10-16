'use strict';
// Compatibility alias: all Workshop behavior is implemented centrally.
const entry = require('./WorkshopEndpoints').endpoints.find(x => x.endpoint === 'UploadWorkshop');
if (!entry) throw new Error('Missing central Workshop handler: UploadWorkshop');
module.exports = entry;
