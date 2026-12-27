<div align="center">

<img src="docs/images/cover.webp" width="100%" alt="HonestView API cover with a sample of its code">

# HonestView API

**The API behind HonestView, a service review platform**

<img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express">
<img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB">

<a href="https://github.com/imamhossenbu/HonestView"><b>HonestView</b></a>

</div>

---

## The app it powers

Screens from the HonestView web app, which uses this API.

<table>
<tr>
<td width="50%"><img src="docs/images/screen-1.webp" alt="Featured services"><br><sub>Featured services</sub></td>
<td width="50%"><img src="docs/images/screen-2.webp" alt="Client reviews"><br><sub>Client reviews</sub></td>
</tr>
</table>

## Features

- Services: add, search, filter, update and delete
- Reviews: post, edit and delete
- Reviews by user, protected with a JWT cookie
- Site counts for the home page

## API routes

| Method | Route | What it does |
| --- | --- | --- |
| GET, POST | `/services` | Featured services, add a service |
| GET | `/servicesAll` | Search and filter services |
| GET, DELETE | `/services/:id` | One service |
| PUT | `/updateServices/:id` | Update a service |
| POST | `/reviews` | Post a review |
| GET, DELETE | `/reviews/:id` | Read or delete reviews |
| PUT | `/updateReviews/:id` | Edit a review |
| GET | `/reviewsByEmail` | My reviews (signed in) |
| POST | `/jwt`, `/logout` | Start or end a session |

## Run locally

```bash
git clone https://github.com/imamhossenbu/HonestView-server.git
cd HonestView-server
```

Create a `.env` file with your own values:

```env
PORT=
NODE_ENV=
db_user=
db_password=
SECRET_KEY=
```

Then start it:

```bash
npm install
npm start
```
