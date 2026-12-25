import Avatar from "@src/shared/ui/atoms/Avatar"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import Carousel from "@src/shared/ui/molecules/Carousel"
import { MOCK_DOG_FRIENDS, MOCK_NEXT_WALK } from "./constants.ts"
import styles from "./HomeScreen.module.css"

function HomeScreen() {
    return (
        <div className={styles.screen}>
            <Text as="h1" size="xl" weight="semibold">
                Home
            </Text>

            <section className={styles.card} aria-label={MOCK_NEXT_WALK.kindLabel}>
                <span className={styles.chip}>
                    <Icon name="calendar" className={styles.chipIcon} />
                    <Text size="sm" weight="medium">
                        {MOCK_NEXT_WALK.whenLabel}
                    </Text>
                </span>
                <Text
                    as="p"
                    size="2xl"
                    weight="semibold"
                    className={styles.time}
                >
                    {MOCK_NEXT_WALK.time}
                </Text>
                <Text tone="muted">{MOCK_NEXT_WALK.kindLabel}</Text>
                <span className={styles.location}>
                    <Icon name="location" className={styles.chipIcon} />
                    <Text tone="muted">{MOCK_NEXT_WALK.location}</Text>
                </span>
                <Text size="sm" tone="muted">
                    {MOCK_NEXT_WALK.companions}
                </Text>
                <button
                    type="button"
                    className={styles.logWalk}
                    onClick={() => undefined}
                >
                    <Icon name="walk" />
                    Log walk
                </button>
            </section>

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
