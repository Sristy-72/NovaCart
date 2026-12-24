# Getting Started

First, run the development server:

```bash
npm run dev

```

## Setup frontend

```bash
npx create-next-app@latest .
```

## Setup Backend

```bash
npm init -y
npm install express cors dotenv nodemon

```

## Postgre connection

```bash
npm i pg
```

- const pool = new Pool({
- host: "localhost",
- user: "postgres",
- port: 5432,
- password: process.env.DB_PASSWORD,
- database: "ecommerce",
- });

### decision making and problem faced

- method 1- using backend and multer for uploading image to backend and then uploading it to s3 , I used method in which i did not used backend for storing image i only send the image metadata to backend and did not used multer and from backend metadata using s3 client it generated the presigned url and image was put into the url without involving backend.
  [![Architecture diagram of Novacart](https://gitdiagram.com/sristy-72/novacart/diagram.png)](https://gitdiagram.com/sristy-72/novacart?utm_source=readme&utm_medium=picture)
