sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet"
], function (Controller, JSONModel, MessageToast, Fragment, Filter, FilterOperator, Spreadsheet) {
    "use strict";

    return Controller.extend("my.library.app.controller.Worklist", {

        onInit: function () {
            var oLocalModel = new JSONModel({
                mode: "create",
                data: {}
            });
            this.getView().setModel(oLocalModel, "local");
        },

        // ---------- CREATE ----------
        onAdd: function () {
            var oLocal = this.getView().getModel("local");
            oLocal.setProperty("/mode", "create");
            oLocal.setProperty("/data", {
                bookName: "",
                author: "",
                year: 2025,
                isAvailable: true
            });

            this._oEditContext = null; // reset edit reference
            this._openDialog();
        },

        // ---------- EDIT ----------
        onEdit: function (oEvent) {
            var oModel = this.getView().getModel("local");
            var oContext = oEvent.getSource().getBindingContext();
            var oData = oContext.getObject();

            // Save the actual Context Object so we know what to update later
            this._oEditContext = oContext;

            oModel.setProperty("/mode", "edit");
            oModel.setProperty("/data", {
                bookName: oData.bookName,
                author: oData.author,
                year: oData.year,
                isAvailable: oData.isAvailable
            });

            this._openDialog();
        },

        // ---------- DELETE ----------
        onDelete: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();

            oContext.delete().then(function () {
                MessageToast.show("Book Deleted");
            }).catch(function (oError) {
                MessageToast.show(oError.message);
            });
        },

        // ---------- SAVE (Create or Update) ----------
        onSaveDialog: function () {
            var oView = this.getView();
            var oLocalModel = oView.getModel("local");
            var sMode = oLocalModel.getProperty("/mode");
            var oPayload = oLocalModel.getProperty("/data");

            oPayload.year = parseInt(oPayload.year);

            if (sMode === "create") {
                // --- CREATE LOGIC ---
                var oListBinding = oView.byId("table").getBinding("items");
                oListBinding.create(oPayload).created().then(function () {
                    sap.m.MessageToast.show("Book Created!");
                });

            } else {
                // --- UPDATE LOGIC ---
                // Use the stored Context Object directly
                var oContext = this._oEditContext;

                if (oContext) {
                    oContext.setProperty("bookName", oPayload.bookName);
                    oContext.setProperty("author", oPayload.author);
                    oContext.setProperty("year", oPayload.year);
                    oContext.setProperty("isAvailable", oPayload.isAvailable);
                    sap.m.MessageToast.show("Book Updated!");
                }
            }

            this._closeDialog();
        },

        // ---------- SEARCH ----------
        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var oTable = this.byId("table");
            var oBinding = oTable.getBinding("items");

            if (!sQuery) {
                oBinding.filter([]);
                return;
            }

            var oFilter = new Filter({
                filters: [
                    new Filter("bookName", FilterOperator.Contains, sQuery),
                    new Filter("author", FilterOperator.Contains, sQuery)
                ],
                and: false
            });

            oBinding.filter([oFilter]);
        },

        // ---------- EXCEL DOWNLOAD ----------
        onDownloadExcel: function () {
            var oTable = this.byId("table");
            var oRowBinding = oTable.getBinding("items");
            var aCols = [];

            aCols.push({ label: 'Book Name', property: 'bookName', type: 'string' });
            aCols.push({ label: 'Author', property: 'author', type: 'string' });
            aCols.push({ label: 'Year', property: 'year', type: 'number', scale: 0 });
            aCols.push({ label: 'Available', property: 'isAvailable', type: 'boolean' });

            var oSettings = {
                workbook: { columns: aCols },
                dataSource: oRowBinding,
                fileName: "Library_Books.xlsx",
                worker: false // Disable worker for local testing
            };

            var oSheet = new Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
            });
        },

        // ---------- PDF DOWNLOAD (Print) ----------
        onDownloadPDF: function () {
            window.print();
        },

        // ---------- DIALOG HELPERS ----------
        _openDialog: async function () {
            var oView = this.getView();

            if (!this._oDialog) {
                this._oDialog = await Fragment.load({
                    id: oView.getId(),
                    name: "my.library.app.view.BookDialog",
                    controller: this
                });
                oView.addDependent(this._oDialog);
            }

            this._oDialog.open();
        },

        _closeDialog: function () {
            if (this._oDialog) {
                this._oDialog.close();
            }
        },

        onCancelDialog: function () {
            this._closeDialog();
        }

    });
});