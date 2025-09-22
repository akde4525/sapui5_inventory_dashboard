sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  "sap/ui/core/Fragment",
  "inventorydashboard/service/ODataService"
], function (Controller, JSONModel, MessageToast, MessageBox, Fragment, ODataService) {
  "use strict";

  return Controller.extend("inventorydashboard.controller.BatchOperations", {
    onInit: function () {
      this.oModel = this.getOwnerComponent().getModel();
      this.oProductModel = new JSONModel([]);
      this.getView().setModel(this.oProductModel, "ProductModel");
    },

    onAddRow: function () {
      const aData = this.oProductModel.getData();
      aData.push({
        ID: Math.floor(Math.random() * 10000),
        Name: "",
        Price: ""
      });
      this.oProductModel.setData(aData);
    },

    onDeleteSelected: function () {
      const oTable = this.getView().byId("batchTable");
      const aSelectedItems = oTable.getSelectedItems();
      if (aSelectedItems.length === 0) {
        MessageToast.show("No rows selected.");
        return;
      }

      const aData = this.oProductModel.getData();
      const aIndices = aSelectedItems.map(item => parseInt(item.getBindingContext("ProductModel").getPath().split("/")[1]));
      const aRemaining = aData.filter((_, index) => !aIndices.includes(index));
      this.oProductModel.setData(aRemaining);
      oTable.removeSelections(true);
    },

    onSubmitBatch: function () {
      const aData = this.oProductModel.getData();
      const aPromises = aData.map(product => {
        return ODataService.createProduct(this.oModel, product, {
          groupId: "batchGroup",
          changeSetId: "batchChanges"
        });
      });

      Promise.all(aPromises)
        .then(() => {
          MessageToast.show("Batch submitted successfully.");
          this.oProductModel.setData([]);
          this.oModel.refresh(true);
        })
        .catch(err => {
          console.error("Batch submission failed:", err);
          MessageBox.error("Batch submission failed.");
        });
    },

    onOpenBatchDialog: function () {
      const oView = this.getView();
      if (!this.pBatchDialog) {
        this.pBatchDialog = Fragment.load({
          id: oView.getId(),
          name: "inventorydashboard.controller.fragments.BatchProductDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this.pBatchDialog.then(function (oDialog) {
        oDialog.open();
      });
    },

    onGenerateProductFields: function () {
      const iCount = parseInt(this.getView().byId("productCountInput").getValue());
      const oVBox = this.getView().byId("productInputContainer");
      oVBox.removeAllItems();

      for (let i = 0; i < iCount; i++) {
        const oNameInput = new sap.m.Input({ placeholder: "Product Name" });
        const oPriceInput = new sap.m.Input({ placeholder: "Price", type: "Number" });
        const oHBox = new sap.m.HBox({
          items: [oNameInput, oPriceInput],
          alignItems: "Center",
          justifyContent: "SpaceBetween"
        });
        oHBox.data("nameInput", oNameInput);
        oHBox.data("priceInput", oPriceInput);
        oVBox.addItem(oHBox);
      }
    },

    onSubmitGeneratedProducts: function () {
      const oVBox = this.getView().byId("productInputContainer");
      const aItems = oVBox.getItems();
      const aProducts = [];

      for (let i = 0; i < aItems.length; i++) {
        const oHBox = aItems[i];
        const oNameInput = oHBox.data("nameInput");
        const oPriceInput = oHBox.data("priceInput");

        const sName = oNameInput.getValue();
        const sPrice = oPriceInput.getValue();

        if (!sName || isNaN(sPrice)) {
          MessageBox.warning("Please enter valid product name and price.");
          return;
        }

        aProducts.push({
          ID: Math.floor(Math.random() * 10000),
          Name: sName,
          Price: sPrice
        });
      }

      const aPromises = aProducts.map(product => {
        return ODataService.createProduct(this.oModel, product, {
          groupId: "batchGroup",
          changeSetId: "batchChanges"
        });
      });

      Promise.all(aPromises)
        .then(() => {
          MessageToast.show("Products added successfully.");
          this.pBatchDialog.then(dialog => dialog.close());
          this.oModel.refresh(true);
        })
        .catch(err => {
          console.error("Batch creation failed:", err);
          MessageBox.error("Batch creation failed.");
        });
    },

    onCancelBatchDialog: function () {
      this.pBatchDialog.then(dialog => dialog.close());
    }
  });
});
