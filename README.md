npm run dev

Silahkan persiapkan db mongo "bookstore", pada collection user silahkan insert user sebagai berikut :

users = [{
  "email": "kenjibanzai@gmail.com",
  "passwordHash": "$2b$10$L0vZM9QtwimRVxQiEJ3HYOOLQmLhC9CivV4QeERQTea7Ue6Feufgm",
  "role": "customer"
},{
  "email": "admin@gmail.com",
  "passwordHash": "$2b$10$L0vZM9QtwimRVxQiEJ3HYOOLQmLhC9CivV4QeERQTea7Ue6Feufgm",
  "role": "admin"
}]


// LOGIN
curl --location 'http://localhost:3000/api/auth/login' \
--header 'Content-Type: application/json' \
--data-raw '{"email":"kenjibanzai@gmail.com","password":"12345","role":"customer"}'

//Customer - get all books
curl --location 'http://localhost:3000/api/customer/books'


//Customer - get detail book
curl --location 'http://localhost:3000/api/customer/books/69193f5cace5e6af0da05165'

//Customer - Add cart
curl --location 'http://localhost:3000/api/customer/cart/add' \
--header 'Content-Type: application/json' \
--header 'Authorization: ••••••' \
--data '{"bookId":"69197a7feb104e7b931112f6","qty":1}'

//Customer -  Delete item cart
curl --location --request DELETE 'http://localhost:3000/api/customer/cart/remove/69197a7feb104e7b931112f6' \
--header 'Authorization: ••••••'

//Customer -  Checkout
curl --location --request POST 'http://localhost:3000/api/customer/checkout' \
--header 'Authorization: ••••••'

//Customer - payment callback
curl --location 'http://localhost:3000/api/customer/payment/callback' \
--header 'Authorization: ••••••' \
--header 'Content-Type: application/json' \
--data '{"orderId":"69199337ee953cd4422949ef","status":"failed","providerRef":"jhsuywetwty"}'




//Admin - insert books
curl --location 'http://localhost:3000/api/admin/books' \
--header 'Authorization: ••••••' \
--header 'Content-Type: application/json' \
--data '{"title":"Mengejar matahari","author":"Frinsiska Oktaviana Simanjuntak","stock":2,"price":35000}'

//Admin - Upadate stock
curl --location 'http://localhost:3000/api/admin/books/69197a7feb104e7b931112f6/stock' \
--header 'Authorization: ••••••' \
--header 'Content-Type: application/json' \
--data '{
  "delta": 3
}'

//Admin - Delete book
curl --location --request DELETE 'http://localhost:3000/api/admin/books/69199e3ea17de6ae0a073130' \
--header 'Authorization: ••••••'

//Admin - Get All books
curl --location 'http://localhost:3000/api/admin/books' \
--header 'Authorization: ••••••'

//Admin - Get detail of book
curl --location 'http://localhost:3000/api/admin/books/69197a7feb104e7b931112f6' \
--header 'Authorization: ••••••'

//Admin - Get all Orders
curl --location 'http://localhost:3000/api/admin/orders' \
--header 'Authorization: ••••••'

//Admin - Get reports
curl --location 'http://localhost:3000/api/admin/reports/sales' \
--header 'Authorization: ••••••'
