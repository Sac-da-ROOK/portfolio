import { ChessSelectedGamesGraphic } from "@/components/ChessRatingGraphic";
import styles from "./ChessSelectedGames.module.css";

const collections = [
    {
        name: "Buffalo Grove Swiss 8",
        href: "https://www.chess.com/analysis/collection/buffalo-grove-sunday-swiss-Px2ZNyJn/3yCTTzdsK4/games",
    },
    {
        name: "Kumbaya #163 March",
        href: "https://www.chess.com/analysis/collection/kumbaya-march-YBuhFRcJ/4EgTQ7FfwC/games",
    },
];

export default function ChessSelectedGames() {
    return (
        <ChessSelectedGamesGraphic>
            <div className={styles.center}>
                <div className={styles.listPanel}>
                    <div className={styles.header}>
                        <span>Chess.com collections</span>
                        <span>{collections.length} tournaments</span>
                    </div>
                    <ul className={styles.list} aria-label="Selected game collections">
                        {collections.map((collection) => (
                            <li key={collection.href}>
                                <a href={collection.href} target="_blank" rel="noopener noreferrer">
                                    {collection.name}
                                    <span aria-hidden="true">↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </ChessSelectedGamesGraphic>
    );
}
