import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { nextUpcomingEvent, type CalendarSnapshot } from "@src/domain"
import {
    useCalendarStore,
    useCalendarStoreRevision,
    useSnapshotReady,
} from "@src/app/providers/CalendarStoreProvider"
import Avatar from "@src/shared/ui/atoms/Avatar"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import AddressLink from "@src/shared/ui/molecules/AddressLink"
import Carousel from "@src/shared/ui/molecules/Carousel"
import LoadingState from "@src/shared/ui/molecules/LoadingState"
import { MOCK_DOG_FRIENDS, isDisabledDogFriendSection } from "./constants.ts"
import { nextEventCard } from "./helpers.ts"
import styles from "./HomeScreen.module.css"

function HomeScreen() {
    const store = useCalendarStore()
    const dataRevision = useCalendarStoreRevision()
    const snapshotReady = useSnapshotReady()
    const navigate = useNavigate()
    const location = useLocation()
    const [snapshot, setSnapshot] = useState<CalendarSnapshot | undefined>()

    useEffect(() => {
        if (!snapshotReady)
            return

        let cancelled = false

        void store.load().then((loaded) => {
            if (!cancelled)
                setSnapshot(loaded)
        })

        return () => {
            cancelled = true
        }
    }, [store, location.key, dataRevision, snapshotReady])

    const snapshotLoaded = snapshotReady && snapshot !== undefined
    const next = snapshotLoaded
        ? nextUpcomingEvent(snapshot.events)
        : undefined
    const card = next && snapshotLoaded
        ? nextEventCard(next, snapshot)
        : undefined

    return (
        <div className={styles.screen}>
            <Text as="h1" size="xl" weight="semibold">
                Home
            </Text>

            {!snapshotLoaded ? (
                <LoadingState label="Loading calendar…" />
            ) : card ? (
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
                        <AddressLink
                            label={card.location.label}
                            href={card.location.href}
                        />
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

            {snapshotLoaded && !isDisabledDogFriendSection ? (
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
            ) : null}
        </div>
    )
}

export default HomeScreen