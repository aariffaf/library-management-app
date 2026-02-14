using { library.db as db } from '../db/interaction';

service libraryService{
    entity Books as projection on db.Books;
}