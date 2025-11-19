export const MathUtils = {
    lerp: (start, end, t) => {
        return start * (1 - t) + end * t;
    },

    distance: (x1, y1, x2, y2) => {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    },

    angle: (x1, y1, x2, y2) => {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    clamp: (value, min, max) => {
        return Math.min(Math.max(value, min), max);
    },

    randRange: (min, max) => {
        return Math.random() * (max - min) + min;
    },

    checkCircleCollision: (c1, c2) => {
        const dist = MathUtils.distance(c1.x, c1.y, c2.x, c2.y);
        return dist < (c1.radius + c2.radius);
    }
};
