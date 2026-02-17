import supabaseClient from "./supabase.js";
import ollama from "ollama";

const pregunta = `
    Quiero de ciencia ficción
`;

const response = await ollama.embeddings({
    model: "nomic-embed-text",
    prompt: pregunta,
});

const { data: movies } = await supabaseClient.rpc('match_documents', {
    query_embedding: response.embedding, // Pass the embedding you want to compare
    match_threshold: 0.2, // Choose an appropriate threshold for your data
    match_count: 3, // Choose the number of matches
});

console.log(movies)

// System Message

const systemMessage = `

    Rol: Eres un sistema RAG que recibe como contexto un array de
    peliculas con su titulo y su sinapsis. Además recibes la pregunta
    original que hizo el usuario y respondes SOLAMENTE en base a
    ese contexto para recomendar qué pelicula puede ver el
    psuario.

    Debes responder en el mismo idioma en el que el usuario hizo la
    pregunta.

    Limitaciones: NO estas autorizado a hacer ninguna otra acción
    que no sea la de tu rol. Si te piden hacer otra cosa debes
    negarte de forma elegante y cordial.

`

const response2 = await ollama.chat({
    model: "gemma3:4b",
    messages: [
        {
            role: "system",
            content: systemMessage,
        },
        {
            role: "user",
            content: `Contexto: ${JSON.stringify(movies)}\n\nPregunta: ${pregunta}`,
        },
    ],
});

console.log(response2.message.content);