import React from 'react';
import DocBreadcrumbs from '@theme-original/DocBreadcrumbs';
import DocInfo from '@site/src/components/DocInfo';

// Shows who owns and changed the document, right under the breadcrumbs of every page.
export default function DocBreadcrumbsWrapper(props) {
  return (
    <>
      <DocBreadcrumbs {...props} />
      <DocInfo />
    </>
  );
}
