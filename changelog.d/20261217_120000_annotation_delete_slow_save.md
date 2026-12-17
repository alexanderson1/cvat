### Fixed

- Saving a job could take minutes or time out when it deleted or updated skeletons,
  if the job's annotations had been created after the database last refreshed its statistics
  (<https://github.com/cvat-ai/cvat/pull/XXXX>)
