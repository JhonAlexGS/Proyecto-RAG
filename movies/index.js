import { movies } from "./data.js";
import ollama from "ollama";
import supabaseClient from "./supabase.js";

const data = movies[0].results.map((movie) => {
    return {
        id: movie.id,
        title: movie.title,
        overview: movie.overview,
        release_date: movie.release_date,
        adult: movie.adult,
        backdrop_path: movie.backdrop_path,
        genre_ids: movie.genre_ids,
        original_language: movie.original_language,
        original_title: movie.original_title,
        popularity: movie.popularity,
        poster_path: movie.poster_path,
        video: movie.video,
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
    };
});

data.forEach(async (mv) => {

    const content = `Title: ${mv.title} Overview: ${mv.overview}`;
    const response = await ollama.embeddings({
        model: "nomic-embed-text",
        prompt: content,
    });
    // console.log(response.embedding);


    const { data, error } = await supabaseClient.from("movies")
    .insert({
        vector: response.embedding,
        content: `Title: ${mv.title} Overview: ${mv.overview}`,
        metadata: {
            id: mv.id,
            release_date: mv.release_date,
            adult: mv.adult,
            backdrop_path: mv.backdrop_path,
            original_language: mv.original_language,
            original_title: mv.original_title,
            popularity: mv.popularity,
            poster_path: mv.poster_path,
            video: mv.video,
            vote_average: mv.vote_average,
            vote_count: mv.vote_count,
        },
    });

    if (error) {
        console.error(error);
    } else {
        console.log(`Movie ${mv.id} inserted successfully`);
    }

});

