const { validateSignup, safeReturnPath } = require('../lib/authValidation');

describe('signup validation', () => {
  test('accepts a valid adult signup', () => {
    expect(validateSignup({ username: 'andrew', password: 'Strongpass1!', age: '25', email: 'andrew@example.com' })).toBeNull();
  });

  test.each([
    { username: 'ab', password: 'Strongpass1!', age: 25, email: 'andrew@example.com' },
    { username: 'andrew', password: 'weak', age: 25, email: 'andrew@example.com' },
    { username: 'andrew', password: 'Strongpass1!', age: 15, email: 'andrew@example.com' },
    { username: null, password: 'Strongpass1!', age: 25, email: 'andrew@example.com' },
    { username: 'andrew', password: 'Strongpass1!', age: 'not-a-number', email: 'andrew@example.com' },
    { username: 'andrew', password: 'Strongpass1!', age: 25, email: 'invalid-email' },
  ])('rejects invalid signup data %#', (input) => {
    expect(validateSignup(input)).toEqual(expect.any(String));
  });
});

describe('post-auth return path', () => {
  test('allows a local application path', () => {
    expect(safeReturnPath('/savedpage.html')).toBe('/savedpage.html');
  });

  test.each(['https://example.com', '//example.com', undefined])('rejects unsafe or missing path %s', (path) => {
    expect(safeReturnPath(path)).toBe('/homepage.html');
  });
});
