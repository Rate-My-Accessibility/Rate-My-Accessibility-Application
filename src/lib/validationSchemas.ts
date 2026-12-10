import * as Yup from 'yup';

export const SuggestFeatureSchema = Yup.object({
  name: Yup.string().required(),
  comments: Yup.string().optional(),
  longitude: Yup.number().required(),
  latitude: Yup.number().required(),
  type: Yup.string().oneOf(['ELEVATOR', 'RAMP', 'WHEELCHAIR_LIFT', 'PARKING']).required(),
})

const isValidRating = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= 10;

export const createReviewSchema = (aspectKeys: string[]) =>
  Yup.object({
    featureId: Yup.number().required(),
    scores: Yup.object()
      .default({})
      .test(
        'valid-ratings',
        'Ratings must be whole numbers between 1 and 10.',
        (scores) =>
          Object.entries(scores ?? {}).every(
            ([key, score]) =>
              aspectKeys.includes(key) &&
              (score === null || isValidRating(score)),
          ),
      ),
    text: Yup.string().trim().default(''),
  }).test(
    'text-or-all-ratings',
    'Write a review or rate every aspect.',
    function (review) {
      const hasText =
        typeof review?.text === 'string' && review.text.trim().length > 0;
      const scores = review?.scores as Record<string, unknown> | undefined;
      const allAspectsRated =
        aspectKeys.length > 0 &&
        aspectKeys.every((key) => isValidRating(scores?.[key]));

      return hasText || allAspectsRated
        ? true
        : this.createError({
            path: 'text',
            message: 'Write a review or rate every aspect.',
          });
    },
  );

export const AddImageSchema = Yup.object({
  source: Yup.mixed<FileList>().optional(),
  reviewId: Yup.number().required(),
  featureId: Yup.number().required(),
});


export const HawaiiEmailSchema = Yup.string()
  .trim()
  .lowercase()
  .email('Email is invalid')
  .matches(/^[^\s@]+@hawaii\.edu$/, 'Only @hawaii.edu email addresses are allowed')
  .max(254, 'Email is too long')
  .required('Email is required');

// Keep the existing password limits for compatibility with your current form.
// Do not trim or lowercase passwords.
export const PasswordSchema = Yup.string()
  .strict()
  .min(6, 'Password must be at least 6 characters')
  .max(40, 'Password must not exceed 40 characters')
  .required('Password is required');

export const SignUpSchema = Yup.object({
  email: HawaiiEmailSchema,
  password: PasswordSchema,
  confirmPassword: Yup.string()
    .required('Confirm Password is required')
    .oneOf([Yup.ref('password')], 'Confirm Password does not match'),
});
