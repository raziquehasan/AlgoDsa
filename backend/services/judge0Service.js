const axios = require('axios');

class Judge0Service {
  constructor() {
    this.baseURL = process.env.JUDGE0_API_URL;
    this.apiKey = process.env.JUDGE0_API_KEY;
    this.host = process.env.JUDGE0_HOST;
    
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      headers: {
        'X-RapidAPI-Key': this.apiKey,
        'X-RapidAPI-Host': this.host,
        'Content-Type': 'application/json'
      }
    });

    // Language ID mapping for Judge0
    this.languageIds = {
      'javascript': 63,  // Node.js
      'python': 71,      // Python 3
      'java': 62,        // Java
      'cpp': 54,         // C++ (GCC 9.2.0)
      'c': 50,           // C (GCC 9.2.0)
      'csharp': 51,      // C#
      'go': 60,          // Go
      'rust': 73,        // Rust
      'php': 68,         // PHP
      'ruby': 72         // Ruby
    };
  }

  // Get available languages
  async getLanguages() {
    try {
      const response = await this.axiosInstance.get('/languages');
      return response.data;
    } catch (error) {
      console.error('Error fetching languages:', error.response?.data || error.message);
      throw new Error('Failed to fetch available languages');
    }
  }

  // Submit code for execution
  async submitCode(sourceCode, languageId, stdin = '', expectedOutput = '') {
    try {
      const submissionData = {
        source_code: sourceCode,
        language_id: languageId,
        stdin: stdin,
        expected_output: expectedOutput,
        cpu_time_limit: 5,      // 5 seconds
        memory_limit: 256000,   // 256 MB
        wall_time_limit: 10,    // 10 seconds
        max_processes_and_or_threads: 120,
        enable_per_process_and_thread_time_limit: false,
        enable_per_process_and_thread_memory_limit: false,
        max_file_size: 2048     // 2 MB
      };

      const response = await this.axiosInstance.post('/submissions', submissionData, {
        params: {
          base64_encoded: false,
          wait: true,
          fields: '*'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error submitting code:', error.response?.data || error.message);
      throw new Error('Failed to submit code for execution');
    }
  }

  // Get submission result by token
  async getSubmission(token) {
    try {
      const response = await this.axiosInstance.get(`/submissions/${token}`, {
        params: {
          base64_encoded: false,
          fields: '*'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching submission:', error.response?.data || error.message);
      throw new Error('Failed to fetch submission result');
    }
  }

  // Execute code with test cases
  async executeWithTestCases(sourceCode, language, testCases) {
    const languageId = this.languageIds[language.toLowerCase()];
    
    if (!languageId) {
      throw new Error(`Unsupported language: ${language}`);
    }

    const results = [];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        // Modify source code for different languages to handle input properly
        let modifiedCode = sourceCode;
        
        if (language.toLowerCase() === 'javascript') {
          // For JavaScript, wrap the function call with test input
          modifiedCode = this.wrapJavaScriptCode(sourceCode, testCase.input);
        }
        
        const result = await this.submitCode(
          modifiedCode,
          languageId,
          testCase.input,
          testCase.expectedOutput
        );

        // Clean up output (remove extra newlines/whitespace)
        const actualOutput = (result.stdout || '').trim();
        const expectedOutput = (testCase.expectedOutput || '').trim();
        
        // Determine if test case passed
        const passed = actualOutput === expectedOutput;
        
        // Determine status based on Judge0 response (for testResults)
        let status = 'Failed'; // Default
        if (result.status) {
          if (result.status.id === 3) status = 'Passed';
          else if (result.status.id === 4) status = 'Failed';
          else if (result.status.id === 5) status = 'Failed'; // Time Limit
          else if (result.status.id === 6) status = 'Error'; // Compilation Error
          else if (result.status.id >= 7 && result.status.id <= 12) status = 'Error'; // Runtime Errors
          else if (result.status.id === 13) status = 'Error'; // Internal Error
          else if (result.status.id === 14) status = 'Error'; // Exec Format Error
          else status = 'Error';
        }
        
        results.push({
          testCase: i + 1,
          input: testCase.input,
          expectedOutput: expectedOutput,
          actualOutput: actualOutput,
          passed: passed,
          status: status,
          executionTime: result.time,
          memoryUsed: result.memory,
          stderr: result.stderr || '',
          compileOutput: result.compile_output || ''
        });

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

    // Calculate overall result
    const passedTests = results.filter(r => r.passed).length;
    const totalTests = results.length;
    
    // Determine overall verdict
    let verdict = 'Accepted';
    if (passedTests === 0) {
      // Check if there were compilation errors
      const hasCompileError = results.some(r => r.status === 'Compilation Error');
      if (hasCompileError) {
        verdict = 'Compilation Error';
      } else {
        const hasRuntimeError = results.some(r => r.status.includes('Runtime Error'));
        if (hasRuntimeError) {
          verdict = 'Runtime Error';
        } else {
          verdict = 'Wrong Answer';
        }
      }
    } else if (passedTests < totalTests) {
      verdict = 'Wrong Answer';
    }

    return {
      success: passedTests === totalTests,
      passedTests,
      totalTests,
      results,
      verdict
    };
  }

  // Wrap JavaScript code to handle function-based problems
  wrapJavaScriptCode(sourceCode, input) {
    // If the code contains a function definition, we need to call it with the input
    if (sourceCode.includes('function ')) {
      // Extract function name (simple regex)
      const functionMatch = sourceCode.match(/function\s+(\w+)/);
      if (functionMatch) {
        const functionName = functionMatch[1];
        
        // Parse input and create function call
        let functionCall = '';
        if (input && input.trim()) {
          // Split input by lines
          const lines = input.trim().split('\n');
          
          if (lines.length === 1) {
            // Single line input - could be array or single value
            const line = lines[0].trim();
            try {
              // Try to parse as JSON first
              const parsed = JSON.parse(line);
              functionCall = `\nconsole.log(JSON.stringify(${functionName}(${JSON.stringify(parsed)})));`;
            } catch {
              // If not JSON, treat as single value
              const value = isNaN(line) ? `"${line}"` : line;
              functionCall = `\nconsole.log(JSON.stringify(${functionName}(${value})));`;
            }
          } else if (lines.length === 2) {
            // Two lines - typically array and target value
            try {
              const firstArg = JSON.parse(lines[0]);
              const secondArg = isNaN(lines[1]) ? `"${lines[1]}"` : lines[1];
              functionCall = `\nconsole.log(JSON.stringify(${functionName}(${JSON.stringify(firstArg)}, ${secondArg})));`;
            } catch {
              // Fallback to string arguments
              functionCall = `\nconsole.log(JSON.stringify(${functionName}("${lines[0]}", "${lines[1]}")));`;
            }
          } else {
            // Multiple lines - pass as separate arguments
            const args = lines.map(line => {
              try {
                return JSON.stringify(JSON.parse(line));
              } catch {
                return isNaN(line) ? `"${line}"` : line;
              }
            }).join(', ');
            functionCall = `\nconsole.log(JSON.stringify(${functionName}(${args})));`;
          }
        } else {
          functionCall = `\nconsole.log(JSON.stringify(${functionName}()));`;
        }
        
        return sourceCode + functionCall;
      }
    }
    
    // If no function found, return original code
    return sourceCode;
  }

  // Get system info
  async getSystemInfo() {
    try {
      const response = await this.axiosInstance.get('/about');
      return response.data;
    } catch (error) {
      console.error('Error fetching system info:', error.response?.data || error.message);
      throw new Error('Failed to fetch system information');
    }
  }

  // Validate language support
  isLanguageSupported(language) {
    return this.languageIds.hasOwnProperty(language.toLowerCase());
  }

  // Get language ID
  getLanguageId(language) {
    return this.languageIds[language.toLowerCase()];
  }

  // Get all supported languages
  getSupportedLanguages() {
    return Object.keys(this.languageIds);
  }
}

module.exports = new Judge0Service();
