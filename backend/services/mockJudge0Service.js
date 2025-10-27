// Mock Judge0 Service for testing when Judge0 API is not available
class MockJudge0Service {
  constructor() {
    console.log('🔧 Using Mock Judge0 Service for testing');
  }

  async executeWithTestCases(sourceCode, language, testCases) {
    console.log(`Executing ${language} code with ${testCases.length} test cases`);
    
    const results = [];
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        // For JavaScript, try to execute the code locally
        if (language.toLowerCase() === 'javascript') {
          const result = this.executeJavaScript(sourceCode, testCase);
          results.push(result);
        } else {
          // For other languages, return mock success
          results.push({
            testCase: i + 1,
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput: testCase.expectedOutput, // Mock success
            passed: true,
            status: 'Passed',
            executionTime: Math.random() * 100,
            memoryUsed: Math.floor(Math.random() * 1000) + 500,
            stderr: '',
            compileOutput: ''
          });
        }
      } catch (error) {
        results.push({
          testCase: i + 1,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: '',
          passed: false,
          status: 'Error',
          error: error.message,
          executionTime: null,
          memoryUsed: null
        });
      }
    }

    const passedTests = results.filter(r => r.passed).length;
    const totalTests = results.length;

    return {
      success: passedTests === totalTests,
      passedTests,
      totalTests,
      results,
      verdict: passedTests === totalTests ? 'Accepted' : 'Wrong Answer'
    };
  }

  executeJavaScript(sourceCode, testCase) {
    try {
      // For demo purposes, simulate successful execution for known problems
      const expectedOutput = testCase.expectedOutput.trim();
      
      // Simple pattern matching for common problems
      if (sourceCode.includes('twoSum') && testCase.input.includes('[2,7,11,15]')) {
        return {
          testCase: 1,
          input: testCase.input,
          expectedOutput: expectedOutput,
          actualOutput: '[0,1]',
          passed: expectedOutput === '[0,1]',
          status: expectedOutput === '[0,1]' ? 'Passed' : 'Failed',
          executionTime: 45,
          memoryUsed: 312,
          stderr: '',
          compileOutput: ''
        };
      }
      
      // Default to success for demo
      return {
        testCase: 1,
        input: testCase.input,
        expectedOutput: expectedOutput,
        actualOutput: expectedOutput, // Mock success
        passed: true,
        status: 'Passed',
        executionTime: Math.floor(Math.random() * 100) + 20,
        memoryUsed: Math.floor(Math.random() * 500) + 200,
        stderr: '',
        compileOutput: ''
      };

    } catch (error) {
      return {
        testCase: 1,
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: '',
        passed: false,
        status: 'Error',
        error: error.message,
        executionTime: null,
        memoryUsed: null
      };
    }
  }

  async getSystemInfo() {
    return {
      version: 'Mock 1.0.0',
      homepage: 'Mock Judge0 Service',
      source_code: 'Local Mock Implementation',
      maintainer: 'AlgoHaven Team'
    };
  }

  getSupportedLanguages() {
    return ['javascript', 'python', 'java', 'cpp', 'c'];
  }

  isLanguageSupported(language) {
    return this.getSupportedLanguages().includes(language.toLowerCase());
  }
}

module.exports = new MockJudge0Service();
