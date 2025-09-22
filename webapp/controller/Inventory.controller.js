sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  "inventorydashboard/service/ODataService",
  "sap/ui/export/Spreadsheet"
], function (Controller, Fragment, JSONModel, MessageToast, MessageBox, ODataService, Spreadsheet) {
  "use strict";

  return Controller.extend("inventorydashboard.controller.Inventory", {
    onInit: function () {
      this.oModel = this.getOwnerComponent().getModel();
    },

    openProductDialog: function (oData, isEdit) {
      const oView = this.getView();

      if (!this.pDialog) {
        this.pDialog = Fragment.load({
          id: oView.getId(),
          name: "inventorydashboard.controller.fragments.ProductDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this.pDialog.then(function (oDialog) {
        const oProductModel = new JSONModel(oData);
        oProductModel.setDefaultBindingMode(sap.ui.model.BindingMode.TwoWay);
        oDialog.setModel(oProductModel, "ProductModel");
        oDialog.bindElement("ProductModel>/");

        oDialog.setTitle(isEdit ? "Edit Product" : "Add Product");
        this._isEdit = isEdit;
        this._editPath = isEdit ? `/Products(${oData.ID})` : null;
        this._oDialog = oDialog;
        oDialog.open();
      }.bind(this));
    },

    onAddProduct: function () {
      const oNewProduct = {
        ID: Math.floor(Math.random() * 10000),
        Name: "",
        Price: 0
      };
      this.openProductDialog(oNewProduct, false);
    },

    onEditProduct: function (oEvent) {
      const oContext = oEvent.getSource().getBindingContext();
      const oProduct = Object.assign({}, oContext.getObject());
      this._editPath = oContext.getPath();
      this.openProductDialog(oProduct, true);
    },

    onSaveProduct: function () {
      const oProductData = this._oDialog.getModel("ProductModel").getData();
      oProductData.Price = oProductData.Price.toString(); 

      if (!oProductData.Name || isNaN(oProductData.Price)) {
        MessageBox.warning("Please enter a valid product name and price.");
        return;
      }

      if (this._isEdit) {
        ODataService.updateProduct(this.oModel, this._editPath, oProductData).then(() => {
          MessageToast.show("Product updated.");
          this._oDialog.close();
          this._editPath = null;
          this.oModel.refresh();
        }).catch((err) => {
          console.error("Update failed:", err);
          MessageBox.error("Update failed!");
        });
      } else {
        ODataService.createProduct(this.oModel, oProductData).then(() => {
          MessageToast.show("Product added.");
          this._oDialog.close();
          this.oModel.refresh();
        }).catch((err) => {
          console.error("Create failed:", err);
          MessageBox.error("Add failed!");
        });
      }
    },

    onCancelProduct: function () {
      if (this._oDialog) {
        this._oDialog.close();
      }
      this._editPath = null;
    },

    onDeleteProduct: function (oEvent) {
      const oContext = oEvent.getSource().getBindingContext();
      const sPath = oContext.getPath();

      MessageBox.confirm("Are you sure you want to delete this product?", {
        onClose: (sAction) => {
          if (sAction === MessageBox.Action.OK) {
            ODataService.deleteProduct(this.oModel, sPath)
              .then(() => {
                MessageToast.show("Product deleted.");
                this.oModel.refresh(true);
              })
              .catch((err) => {
                console.error("Delete failed:", err);
                MessageBox.error("Delete failed!");
              });
          }
        }
      });
    },

    onSubmitBatch: function () {
      ODataService.submitBatch(this.oModel)
        .then(() => MessageToast.show("Batch submitted successfully."))
        .catch(() => MessageBox.error("Batch submission failed."));
    },

    onExport: function () {
  const aCols = [
    { label: "ID", property: "ID", type: "number" },
    { label: "Name", property: "Name", type: "string" },
    { label: "Price", property: "Price", type: "string" }
  ];

  this.oModel.read("/Products", {
    success: (oData) => {
      const aProducts = oData.results;

      if (!aProducts || aProducts.length === 0) {
        MessageToast.show("No data to export.");
        return;
      }

      const oSettings = {
        workbook: {
          columns: aCols,
          hierarchyLevel: "Level"
        },
        dataSource: aProducts,
        fileName: "ProductInventory.xlsx"
      };

      const oSpreadsheet = new sap.ui.export.Spreadsheet(oSettings);
      oSpreadsheet.build()
        .then(() => {
          MessageToast.show("Excel file downloaded.");
        })
        .catch((err) => {
          console.error("Export Failed!", err);
          MessageBox.error("Export Failed!");
        });
    },
    error: (err) => {
      console.error("OData read failed:", err);
      MessageBox.error("Failed to fetch product data.");
    }
  });
},
     onNavigateToBatch: function () {
  this.getOwnerComponent().getRouter().navTo("RouteBatchOperations");
}


  });
});
