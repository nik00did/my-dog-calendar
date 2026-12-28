import { useNavigate } from "react-router-dom"
import { nextUpcomingEvent } from "@src/domain"
import Avatar from "@src/shared/ui/atoms/Avatar"
import Icon from "@src/shared/ui/atoms/Icon"
import Link from "@src/shared/ui/atoms/Link"
import Text from "@src/shared/ui/atoms/Text"
import Carousel from "@src/shared/ui/molecules/Carousel"
import { createLocalStorageCalendarStore } from "@src/storage"
import { MOCK_DOG_FRIENDS } from "./constants.ts"
import { nextEventCard } from "./helpers.ts"
import styles from "./HomeScreen.module.css"

const store = createLocalStorageCalendarStore()

function HomeScreen() {
    const navigate = useNavigate()
    const snapshot = store.load()
    const next = nextUpcomingEvent(snapshot.events)
    const card = next ? nextEventCard(next, snapshot) : undefined

    return (
        <div className={styles.screen}>
            <Text as="h1" size="xl" weight="semibold">
                Home
            </Text>

            {card ? (
                <section className={styles.card} aria-label={card.kindLabel}>
                    <span className={styles.chip}>
                        <Icon name="calendar" className={styles.chipIcon} />
                        <Text size="sm" weight="medium">
                            {card.whenLabel}
                        </Text>
                    </span>
                    <Text
                        as="p"
                        size="2xl"
                        weight="semibold"
                        className={styles.time}
                    >
                        {card.time}
                    </Text>
                    <Text tone="muted">{card.kindLabel}</Text>
                    {card.location ? (
                        <span className={styles.location}>
                            <Icon name="location" className={styles.chipIcon} />
                            {card.location.href ? (
                                <Link href={card.location.href}>
                                    {card.location.label}
                                </Link>
                            ) : (
                                <Text tone="muted">{card.location.label}</Text>
                            )}
                        </span>
                    ) : null}
                    <Text size="sm" tone="muted">
                        {card.companions}
                    </Text>
                    <button
                        type="button"
                        className={styles.editEvent}
                        onClick={() =>
                            navigate(`/calendar/${next!.id}/edit`)
                        }
                    >
                        Edit event
                    </button>
                </section>
            ) : (
                <section className={styles.card} aria-label="Next event">
                    <Text tone="muted">No upcoming events</Text>
                </section>
            )}

            <section className={styles.friends}>
                <div className={styles.friendsHeader}>
                    <Text as="h2" size="lg" weight="semibold">
                        Dog friends
                    </Text>
                    <button
                        type="button"
                        className={styles.seeAll}
                        onClick={() => undefined}
                    >
                        See all
                        <Icon
                            name="chevronRight"
                            className={styles.seeAllIcon}
                        />
                    </button>
                </div>
                <Carousel aria-label="Dog friends">
                    {MOCK_DOG_FRIENDS.map((dog) => (
                        <div key={dog.id} className={styles.friend}>
                            <Avatar
                                alt={dog.name}
                                fallbackColor={dog.color}
                            />
                            <Text size="sm">{dog.name}</Text>
                        </div>
                    ))}
                </Carousel>
            </section>
        </div>
    )
}

export default HomeScreen
