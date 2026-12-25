export type ChessTournamentRating = {
    ratingSource: string;
    preRating?: number;
    postRating: number;
    preRatingDecimal?: number;
    postRatingDecimal?: number;
    postProvisionalGameCount?: number;
};

export type ChessTournament = {
    id: string;
    eventId: string;
    name: string;
    date: string;
    state: string | null;
    sectionNumber: number;
    sectionName: string;
    ratings: ChessTournamentRating[];
};

export function filterChessTournaments(
    tournaments: ChessTournament[],
    filters: { query: string; rating: string; after: string; before: string },
): ChessTournament[] {
    const query = filters.query.trim().toLocaleLowerCase();
    return tournaments.filter((tournament) =>
        (!query || `${tournament.name} ${tournament.sectionName}`.toLocaleLowerCase().includes(query)) &&
        (!filters.rating || tournament.ratings.some((rating) => rating.ratingSource === filters.rating)) &&
        (!filters.after || tournament.date >= filters.after) &&
        (!filters.before || tournament.date <= filters.before),
    );
}
