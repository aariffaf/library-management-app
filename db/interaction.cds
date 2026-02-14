namespace library.db;

using { cuid } from '@sap/cds/common';

entity Books : cuid{
    bookName : String(100) not null;
    author : String(100) not null;
    year : Integer;
    isAvailable : Boolean default true;

}