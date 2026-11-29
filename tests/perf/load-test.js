import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.API_URL || 'http://localhost:4000/graphql';
const FIXED_VUS = __ENV.VUS ? Number(__ENV.VUS) : 0;
const FIXED_DURATION = __ENV.DURATION || '12s';

export const graphqlErrorRate = new Rate('graphql_errors');
export const listLatency = new Trend('gql_list_duration', true);
export const detailLatency = new Trend('gql_detail_duration', true);
export const toggleLatency = new Trend('gql_toggle_duration', true);

export const options = FIXED_VUS > 0
  ? {
      vus: FIXED_VUS,
      duration: FIXED_DURATION,
      thresholds: {
        http_req_failed: ['rate<0.01'],
        graphql_errors: ['rate<0.01'],
        http_req_duration: ['p(95)<500']
      }
    }
  : {
      stages: [
        { duration: '10s', target: 10 },
        { duration: '10s', target: 25 },
        { duration: '10s', target: 50 },
        { duration: '10s', target: 100 },
        { duration: '15s', target: 200 },
        { duration: '5s', target: 0 }
      ],
      thresholds: {
        http_req_failed: ['rate<0.01'],
        graphql_errors: ['rate<0.01'],
        http_req_duration: ['p(95)<500']
      }
    };

const HEADERS = {
  'Content-Type': 'application/json'
};

export function setup() {
  const res = http.post(
    BASE_URL,
    JSON.stringify({
      query: `query { releases { id } }`
    }),
    { headers: HEADERS }
  );

  const body = res.json();
  const ids = (body?.data?.releases || []).map((r) => r.id);
  if (ids.length === 0) {
    throw new Error('No releases found for load test. Seed at least one release first.');
  }
  return { releaseIds: ids };
}

export default function (data) {
  const releaseId =
    data.releaseIds[Math.floor(Math.random() * data.releaseIds.length)];

  // 1. List releases (read workload)
  const listRes = http.post(
    BASE_URL,
    JSON.stringify({
      query: `query { releases { id name dueDate status completedCount totalSteps } }`
    }),
    { headers: HEADERS, tags: { op: 'list_releases' } }
  );
  listLatency.add(listRes.timings.duration);
  const listJson = listRes.status === 200 ? listRes.json() : null;
  const listOk =
    listRes.status === 200 &&
    Boolean(listJson?.data?.releases) &&
    !listJson?.errors;
  graphqlErrorRate.add(!listOk);
  check(listRes, { 'list status 200': (r) => r.status === 200 });

  // 2. Get single release (read workload)
  const detailRes = http.post(
    BASE_URL,
    JSON.stringify({
      query: `query ($id: ID!) { release(id: $id) { id name status completedSteps completedCount totalSteps additionalInfo } }`,
      variables: { id: releaseId }
    }),
    { headers: HEADERS, tags: { op: 'get_release' } }
  );
  detailLatency.add(detailRes.timings.duration);
  const detailJson = detailRes.status === 200 ? detailRes.json() : null;
  const detailOk =
    detailRes.status === 200 &&
    Boolean(detailJson?.data?.release) &&
    !detailJson?.errors;
  graphqlErrorRate.add(!detailOk);
  check(detailRes, { 'detail status 200': (r) => r.status === 200 });

  // 3. Toggle checklist step (write workload)
  const toggleRes = http.post(
    BASE_URL,
    JSON.stringify({
      query: `mutation ($releaseId: ID!, $stepId: ID!, $completed: Boolean!) { setReleaseStepCompletion(releaseId: $releaseId, stepId: $stepId, completed: $completed) { id status completedCount } }`,
      variables: {
        releaseId,
        stepId: 'tests-passing',
        completed: __ITER % 2 === 0
      }
    }),
    { headers: HEADERS, tags: { op: 'toggle_step' } }
  );
  toggleLatency.add(toggleRes.timings.duration);
  const toggleJson = toggleRes.status === 200 ? toggleRes.json() : null;
  const toggleOk =
    toggleRes.status === 200 &&
    Boolean(toggleJson?.data?.setReleaseStepCompletion) &&
    !toggleJson?.errors;
  graphqlErrorRate.add(!toggleOk);
  check(toggleRes, { 'toggle status 200': (r) => r.status === 200 });

  sleep(0.1);
}
