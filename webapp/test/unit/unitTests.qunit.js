/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"inventorydashboard/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
