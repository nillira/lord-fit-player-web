const express = require("express")
const cors = require("cors")
const fs = require("fs")
const path = require("path")
const os = require("os")

const app = express()

app.use(cors())
app.use(express.static("public"))

const musicFolder = path.join(os.homedir(), "Music")

app.get("/musicas", (req, res) => {

fs.readdir(musicFolder, (err, files) => {

if(err){

return res.status(500).json({erro:"Erro ao ler pasta de músicas"})

}

const musicas = files.filter(file =>

file.endsWith(".mp3") ||
file.endsWith(".wav") ||
file.endsWith(".ogg")

)

res.json(musicas)

})

})

app.get("/musica/:nome", (req,res)=>{

const filePath = path.join(musicFolder, req.params.nome)

res.sendFile(filePath)

})

app.listen(3000, ()=>{

console.log("Lord Fit Player rodando em http://localhost:3000")

})