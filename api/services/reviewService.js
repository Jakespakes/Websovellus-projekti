import { findReviewById, getReviewsByGroupId, createReviewQuery, deleteReviewQuery, updateReviewQuery, findReviewByMovieAndUser } from "../models/reviewModel.js";

// Haetaan kannasta arvostelu id:n perusteella
export async function getReview(id) {
    const review = await findReviewById(id);
    return review;
}

// Haetaan ryhmän jäsenten arvostelut
export async function getGroupReviews(groupId) {
    return await getReviewsByGroupId(groupId);
}

// Luo uuden arvioinnin
export async function createReviewRecord(userId, movieId, rating, comment) {
    const newReview = await createReviewQuery(userId, movieId, rating, comment);
    return newReview;
}

// Poistaa arvioinnin id:n perusteella
export async function deleteReviewById(id) {
    // Käyttäjä voi poistaa arvostelun
    const deletedReview = await deleteReviewQuery(id);
    return deletedReview;
}

// Muokkaa arviointia vain arvostelun ja kommentin perusteella
export async function updateReviewById(rating, comment, id, userId) {
    const updatedReview = await updateReviewQuery(rating, comment, id, userId);
    return updatedReview;
}

// Etsii arvionnin käyttäen movieID ja userID.
export async function getUserReview(movieID, userID) {
    const review = await findReviewByMovieAndUser(movieID, userID);
    return review;
}