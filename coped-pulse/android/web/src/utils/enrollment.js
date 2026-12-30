/** Payment kept from an earlier enrolment. It stays after the learner leaves, so they can rejoin for free. */
export function paymentFor(learnerState, courseId) {
  return learnerState?.enrollmentMeta?.[courseId]?.payment || null;
}

export function needsPayment(course, learnerState) {
  return (
    course.billingType !== 'free' && Number(course.price || 0) > 0 && !paymentFor(learnerState, course.id)
  );
}

/** Learner state after joining a course. Rejoining never replaces an earlier payment. */
export function joinCourse(state, courseId, paymentInfo = null) {
  const enrolledIds = state.enrolledIds.includes(courseId) ? state.enrolledIds : [courseId, ...state.enrolledIds];
  if (paymentFor(state, courseId)) return { ...state, enrolledIds };
  return {
    ...state,
    enrolledIds,
    enrollmentMeta: {
      ...(state.enrollmentMeta || {}),
      [courseId]: {
        at: new Date().toISOString(),
        payment: paymentInfo
          ? {
              method: paymentInfo.method || null,
              amount: paymentInfo.amount ?? null,
              isDemo: Boolean(paymentInfo.isDemo),
            }
          : null,
      },
    },
  };
}

/** Learner state after leaving a course. Progress and payment stay. */
export function leaveCourse(state, courseId) {
  return {
    ...state,
    enrolledIds: state.enrolledIds.filter((id) => id !== courseId),
    lastSession: state.lastSession?.courseId === courseId ? null : state.lastSession,
  };
}
