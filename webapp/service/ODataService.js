sap.ui.define([], function () {
  "use strict";

  return {
    createProduct: function (oModel, oData) {
      console.log("Creating product:", oData);
      return new Promise(function (resolve, reject) {
        oModel.create("/Products", oData, {
          success: resolve,
          error: function (oError) {
            console.error("Create failed:", oError);
            reject(oError);
          }
        });
      });
    },

    updateProduct: function (oModel, sPath, oData) {
      console.log("Updating product at", sPath, "with", oData);
      return new Promise(function (resolve, reject) {
        oModel.update(sPath, oData, {
          success: resolve,
          error: function (oError) {
            console.error("Update failed:", oError);
            reject(oError);
          }
        });
      });
    },

    deleteProduct: function (oModel, sPath) {
      console.log("Deleting product at", sPath);
      return new Promise(function (resolve, reject) {
        oModel.remove(sPath, {
          success: resolve,
          error: function (oError) {
            console.error("Delete failed:", oError);
            reject(oError);
          }
        });
      });
    },

    submitBatch: function (oModel) {
      return new Promise(function (resolve, reject) {
        oModel.submitChanges({
          success: resolve,
          error: reject
        });
      });
    }
  };
});
