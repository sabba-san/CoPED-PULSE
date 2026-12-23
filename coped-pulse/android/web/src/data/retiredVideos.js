/** Bundled module id -> [retired YouTube id, replacement]. Add a row whenever a bundled video link is replaced. */
export const RETIRED_VIDEOS = {
  'm-26': ['0TgLtF3PMOc', 'H4UEKMkUw4g'],
  'm-27': ['mjlsSYLLOSE', 'yxKmMhG8wbY'],
  'm-28': ['ug0gs8kLE48', '6BOfd3hL4GE'],
  'm-29': ['n0FZhQ_GkKw', '6ODy-oAVMlc'],
  'm-30': ['HrxZWNu72WI', 'ocGXyO0Gfgw'],
  'm-31': ['guNdJ5MtX1A', 'JvZDAvS2kWI'],
  'm-32': ['Wn7e9nB3k8w', 'jzhmzCHl7Mk'],
  'm-33': ['kOJFSH_Bn9U', 'D-39JueRJ-Y'],
  'm-34': ['zI3rUMrRLF8', 'gK6CMG0xsZY'],
};

/**
 * Devices keep the course list they saved on first launch, so a new bundle alone never reaches them.
 * Only the retired link changes; a video an instructor picked instead is left alone.
 */
export function replaceRetiredVideos(course) {
  if (!course.syllabusModules?.some((mod) => RETIRED_VIDEOS[mod.id])) return course;
  return {
    ...course,
    syllabusModules: course.syllabusModules.map((mod) => {
      const [retired, replacement] = RETIRED_VIDEOS[mod.id] || [];
      if (!retired) return mod;
      const swap = (url) => (typeof url === 'string' ? url.replace(retired, replacement) : url);
      return {
        ...mod,
        videoUrl: swap(mod.videoUrl),
        mediaUrl: swap(mod.mediaUrl),
        lessons: mod.lessons?.map((lesson) => ({ ...lesson, contentUrl: swap(lesson.contentUrl) })),
      };
    }),
  };
}
