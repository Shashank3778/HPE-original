import { useIntl } from '@edx/frontend-platform/i18n';
import { Button, Card } from '@openedx/paragon';
import { useEffect, useState } from 'react';

import { getConfig } from '@edx/frontend-platform';
import { sendTrackingLogEvent } from '@edx/frontend-platform/analytics';
import { useSelector } from 'react-redux';
import { useModel } from '../../../generic/model-store';
import messages from '../messages';
import { fetchProgressTab } from '../../data';

const StartOrResumeCourseCard = () => {
  const intl = useIntl();
  const {
    courseId,
  } = useSelector(state => state.courseHome);

  const {
    org,
  } = useModel('courseHomeMeta', courseId);
  const {
    tabs,
  } = useModel('courseHomeMeta', courseId);
  const progressTab = tabs.find(tab => tab.slug === 'progress');
  const progressTabLink = progressTab && progressTab.url;

  const eventProperties = {
    org_key: org,
    courserun_key: courseId,
  };

  const {
    resumeCourse: {
      hasVisitedCourse,
      url: resumeCourseUrl,
    },
  } = useModel('outline', courseId);

  const [isComplete, setIsComplete] = useState(false);
  const [apiCalled, setApiCalled] = useState(false)

  useEffect(() => {
    if (courseId) {
      fetch(`${getConfig().LMS_BASE_URL}/api/course_home/progress/${courseId}`, {
        credentials: 'include',
      })
        .then(res => res.json())
        .then(data => {
          if (data?.completion_summary?.incomplete_count === 0) {
            setIsComplete(true);
            setApiCalled(true)
          }
        })
    }
  }, [courseId]);

  if (!resumeCourseUrl) {
    return null;
  }

  const logResumeCourseClick = () => {
    sendTrackingLogEvent('edx.course.home.resume_course.clicked', {
      ...eventProperties,
      event_type: hasVisitedCourse ? 'resume' : 'start',
      url: resumeCourseUrl,
    });
  };

  let buttonLabel;
  if (isComplete) {
    buttonLabel = intl.formatMessage(messages.complete);
  } else {
    buttonLabel = hasVisitedCourse
      ? intl.formatMessage(messages.resume)
      : intl.formatMessage(messages.start);
  }

  let cardLabel;
  if (isComplete) {
    cardLabel = intl.formatMessage(messages.completeBlurb);
  } else {
    cardLabel = hasVisitedCourse
      ? intl.formatMessage(messages.resumeBlurb)
      : intl.formatMessage(messages.startBlurb);
  }

  return (
    <Card className="mb-3 raised-card" data-testid="start-resume-card">
      {apiCalled && <Card.Header
        title={cardLabel}
        actions={(
          <Button
            variant="brand"
            block
            href={isComplete ? progressTabLink : resumeCourseUrl}
            onClick={() => {
              if (!isComplete) {
                logResumeCourseClick()
              }
            }}
          >
            {buttonLabel}
          </Button>
        )}
      />}
      {/* Footer is needed for internal vertical spacing to work out. If you can remove, be my guest */}
      {/* eslint-disable-next-line react/jsx-no-useless-fragment */}
      <Card.Footer><></></Card.Footer>
    </Card>
  );
};

export default StartOrResumeCourseCard;
