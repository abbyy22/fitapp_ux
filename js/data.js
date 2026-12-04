window.FitAppData = (() => {
    const DEFAULT_STATE = {
        users: [],
        me: null,
        seen: 0,
        food: [],
        water: 0,
        weight: 70,
        hist: [],
        streak: 1,
        notes: [],
        routines: {
            cardio: [
                {
                    n: 'Outdoor Running',
                    d: 'Dynamic stretching, light jogging, steady-state run',
                    e: ['Treadmill', 'Jump Rope', 'Brisk Walking']
                }, {
                    n: 'Full Body HIIT',
                    d: 'Jumping jacks, burpees, high knees',
                    e: ['Jumping Jacks', 'Burpees']
                }, {
                    n: 'Low Impact Cardio',
                    d: 'Stationary bike, elliptical, brisk walking',
                    e: ['Stationary Bike', 'Elliptical', 'Brisk Walking']
                }
            ],
            strength: [
                {
                    n: 'Forearms',
                    d: 'Warm up, Seated Palms Up, Wrist Roller',
                    e: ['Warm Up', 'Shoulder Press', 'Tricep Extension']
                }, {
                    n: 'Full Body',
                    d: 'Warm up, Goblet Squat, Lateral Raise, Plank',
                    e: ['Warm Up', 'Goblet Squat', 'Lateral Raise']
                }, {
                    n: 'Chest Shoulders & Triceps',
                    d: 'Shoulder Press, Tricep Extension, Lateral Raise',
                    e: ['Shoulder Press', 'Tricep Extension', 'Lateral Raise']
                }
            ]
        }
    };
    
    const EXERCISES = [
        ['Shoulder Press', 'Shoulders', 's'],
        ['Tricep Extension', 'Triceps', 's'],
        ['Lateral Raise', 'Shoulders', 's'],
        ['Warm Up', 'Full Body', 's'],
        ['Goblet Squat', 'Quadriceps', 's'],
        ['Glute Bridge', 'Glutes', 's'],
        ['Around The World', 'Chest', 's'],
        ['Back Extension', 'Lower Back', 's'],
        ['Treadmill', 'Full Body', 'c'],
        ['Stationary Bike', 'Leg', 'c'],
        ['Elliptical', 'Full Body', 'c'],
        ['Rowing Machine', 'Full Body', 'c'],
        ['Stair Climber', 'Leg', 'c'],
        ['Jump Rope', 'Leg', 'c'],
        ['Burpees', 'Full Body', 'c'],
        ['Jumping Jacks', 'Full Body', 'c'],
        ['Brisk Walking', 'Leg', 'c']
    ];
    
    const CALORIE_GOAL = 2440;
    const INITIAL_SET_COUNT = 4;
    
    const getExerciseMetadata = name =>
        EXERCISES.find(exercise => exercise[0] == name) || [name, 'Full Body'];
    
    const createExerciseSets = () =>
        Array.from({length: INITIAL_SET_COUNT}, () => ({kg: 0, r: 0, d: 0, p: 0}));
    
    return {
        DEFAULT_STATE,
        EXERCISES,
        CALORIE_GOAL,
        createExerciseSets,
        getExerciseMetadata
    };
})();
